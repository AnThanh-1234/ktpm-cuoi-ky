using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Inventory.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Inventory.Handlers;

// Các Domain Event từ Catalog được DomainEventInterceptor phát ra ngay sau khi SaveChangesAsync commit thành công.
// Vì vậy mỗi handler dưới đây tạo một DI scope + AppDbContext riêng để tách biệt vòng đời ChangeTracker,
// tránh lỗi gọi SaveChanges lồng vào DbContext của request đang kết thúc, và đảm bảo tính idempotent (chạy lại không lỗi).

/// <summary>
/// Mẫu thiết kế Observer: lắng nghe <see cref="ProductCreatedEvent"/> từ Catalog để tạo dòng tồn kho ban đầu
/// trong bảng <c>stock_items</c> (cho sản phẩm đơn với VariantId = Guid.Empty hoặc cho từng biến thể SKU).
/// </summary>
public sealed class CreateStockOnProductCreated(IServiceScopeFactory scopes) : IEventHandler<ProductCreatedEvent>
{
    /// <summary>
    /// Tạo các dòng <see cref="StockItem"/> ban đầu theo đúng cấu trúc sản phẩm vừa tạo.
    /// Luôn kiểm tra dòng tồn kho đã tồn tại chưa trước khi INSERT để đảm bảo idempotent.
    /// </summary>
    public async Task HandleAsync(ProductCreatedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        // Trường hợp sản phẩm có biến thể SKU: khởi tạo tồn kho riêng cho từng VariantId.
        if (e.VariantStocks is { Count: > 0 })
        {
            var existingVariantIds = await db.Set<StockItem>()
                .Where(s => s.ProductId == e.ProductId)
                .Select(s => s.VariantId)
                .ToHashSetAsync(ct);

            foreach (var vs in e.VariantStocks)
            {
                if (!existingVariantIds.Contains(vs.VariantId))
                    db.Set<StockItem>().Add(StockItem.Create(e.ProductId, vs.InitialStock, vs.VariantId));
            }

            await db.SaveChangesAsync(ct);
            return;
        }

        // Trường hợp sản phẩm đơn (không có biến thể): tạo 1 dòng duy nhất với VariantId = Guid.Empty.
        if (await db.Set<StockItem>().AnyAsync(s => s.ProductId == e.ProductId && s.VariantId == Guid.Empty, ct))
            return; // idempotent

        db.Set<StockItem>().Add(StockItem.Create(e.ProductId, e.InitialStock));
        await db.SaveChangesAsync(ct);
    }
}

/// <summary>
/// Mẫu thiết kế Observer (xử lý hàng loạt): lắng nghe <see cref="ProductVariantsSyncedEvent"/> khi Seller sửa danh sách biến thể.
/// Chỉ xử lý trong 1 scope + 1 DbContext duy nhất: DELETE biến thể bị gỡ và INSERT biến thể mới thêm,
/// tuyệt đối không bao giờ ghi đè tồn kho thực tế của những biến thể cũ đang được giữ lại.
/// </summary>
public sealed class SyncStockOnProductVariantsSynced(IServiceScopeFactory scopes) : IEventHandler<ProductVariantsSyncedEvent>
{
    /// <summary>
    /// Đồng bộ bảng <c>stock_items</c> với đợt cập nhật biến thể:
    /// 1. Xóa các dòng tồn kho của biến thể đã bị gỡ (dùng <c>ExecuteDeleteAsync</c> nếu là DB quan hệ).
    /// 2. Thêm mới dòng tồn kho ban đầu cho các biến thể vừa tạo (bỏ qua nếu đã tồn tại để idempotent).
    /// </summary>
    public async Task HandleAsync(ProductVariantsSyncedEvent e, CancellationToken ct)
    {
        if (e.AddedVariants.Count == 0 && e.RemovedVariantIds.Count == 0) return;

        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var needsSave = false;

        if (e.RemovedVariantIds.Count > 0)
        {
            var removedIds = e.RemovedVariantIds.Where(id => id != Guid.Empty).Distinct().ToArray();
            if (removedIds.Length > 0)
            {
                if (db.Database.IsRelational())
                {
                    await db.Set<StockItem>()
                        .Where(s => s.ProductId == e.ProductId && removedIds.Contains(s.VariantId))
                        .ExecuteDeleteAsync(ct);
                }
                else
                {
                    var toRemove = await db.Set<StockItem>()
                        .Where(s => s.ProductId == e.ProductId && removedIds.Contains(s.VariantId))
                        .ToListAsync(ct);
                    if (toRemove.Count > 0)
                    {
                        db.Set<StockItem>().RemoveRange(toRemove);
                        needsSave = true;
                    }
                }
            }
        }

        if (e.AddedVariants.Count > 0)
        {
            var addedIds = e.AddedVariants.Select(v => v.VariantId).Distinct().ToArray();
            var existingIds = await db.Set<StockItem>()
                .Where(s => s.ProductId == e.ProductId && addedIds.Contains(s.VariantId))
                .Select(s => s.VariantId)
                .ToHashSetAsync(ct);

            var toAdd = e.AddedVariants
                .Where(v => !existingIds.Contains(v.VariantId))
                .Select(v => StockItem.Create(e.ProductId, v.InitialStock, v.VariantId))
                .ToList();

            if (toAdd.Count > 0)
            {
                db.Set<StockItem>().AddRange(toAdd);
                needsSave = true;
            }
        }

        if (needsSave)
            await db.SaveChangesAsync(ct);
    }
}

/// <summary>Observer: dọn toàn bộ dòng tồn kho (sản phẩm + mọi biến thể) khi sản phẩm bị xóa.</summary>
public sealed class RemoveStockOnProductDeleted(IServiceScopeFactory scopes) : IEventHandler<ProductDeletedEvent>
{
    /// <summary>Xử lý ProductDeletedEvent: xóa sạch toàn bộ dòng tồn kho của sản phẩm và mọi biến thể liên quan.</summary>
    public async Task HandleAsync(ProductDeletedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        if (db.Database.IsRelational())
        {
            await db.Set<StockItem>()
                .Where(s => s.ProductId == e.ProductId)
                .ExecuteDeleteAsync(ct);
            return;
        }

        var items = await db.Set<StockItem>().Where(s => s.ProductId == e.ProductId).ToListAsync(ct);
        if (items.Count == 0) return;

        db.Set<StockItem>().RemoveRange(items);
        await db.SaveChangesAsync(ct);
    }
}
