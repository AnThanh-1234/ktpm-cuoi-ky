using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Inventory.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Inventory.Handlers;

// Event được phát từ bên trong SaveChanges của request, nên handler dùng scope + DbContext riêng
// (không SaveChanges lồng trong DbContext đang lưu).

/// <summary>Observer: tạo dòng tồn kho ban đầu khi Catalog tạo sản phẩm (đơn hoặc kèm biến thể).</summary>
public sealed class CreateStockOnProductCreated(IServiceScopeFactory scopes) : IEventHandler<ProductCreatedEvent>
{
    /// <summary>Xử lý ProductCreatedEvent bằng DbContext riêng: tạo dòng tồn kho ban đầu cho các biến thể hoặc sản phẩm đơn (idempotent).</summary>
    public async Task HandleAsync(ProductCreatedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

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

        if (await db.Set<StockItem>().AnyAsync(s => s.ProductId == e.ProductId && s.VariantId == Guid.Empty, ct))
            return; // idempotent

        db.Set<StockItem>().Add(StockItem.Create(e.ProductId, e.InitialStock));
        await db.SaveChangesAsync(ct);
    }
}

/// <summary>
/// Observer (bulk): xử lý hàng loạt biến thể mới thêm và biến thể bị gỡ trong 1 scope + 1 DbContext duy nhất.
/// Tuyệt đối không ghi đè tồn kho của biến thể đã có.
/// </summary>
public sealed class SyncStockOnProductVariantsSynced(IServiceScopeFactory scopes) : IEventHandler<ProductVariantsSyncedEvent>
{
    /// <summary>Xử lý ProductVariantsSyncedEvent: xóa dòng tồn kho các biến thể bị gỡ và thêm mới dòng tồn cho biến thể vừa thêm.</summary>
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
