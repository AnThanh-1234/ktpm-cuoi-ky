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

/// <summary>Observer: tạo dòng tồn kho cho biến thể mới thêm vào sản phẩm (không bao giờ ghi đè dòng đã tồn tại).</summary>
public sealed class CreateStockOnProductVariantCreated(IServiceScopeFactory scopes) : IEventHandler<ProductVariantCreatedEvent>
{
    public async Task HandleAsync(ProductVariantCreatedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        if (await db.Set<StockItem>().AnyAsync(s => s.ProductId == e.ProductId && s.VariantId == e.VariantId, ct))
            return; // idempotent: tuyệt đối không ghi đè tồn kho thật đang có

        db.Set<StockItem>().Add(StockItem.Create(e.ProductId, e.InitialStock, e.VariantId));
        await db.SaveChangesAsync(ct);
    }
}

/// <summary>Observer: dọn dòng tồn kho khi biến thể bị xóa khỏi sản phẩm.</summary>
public sealed class RemoveStockOnProductVariantDeleted(IServiceScopeFactory scopes) : IEventHandler<ProductVariantDeletedEvent>
{
    public async Task HandleAsync(ProductVariantDeletedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var item = await db.Set<StockItem>()
            .FirstOrDefaultAsync(s => s.ProductId == e.ProductId && s.VariantId == e.VariantId, ct);
        if (item is null) return;

        db.Set<StockItem>().Remove(item);
        await db.SaveChangesAsync(ct);
    }
}

/// <summary>Observer: dọn toàn bộ dòng tồn kho (sản phẩm + mọi biến thể) khi sản phẩm bị xóa.</summary>
public sealed class RemoveStockOnProductDeleted(IServiceScopeFactory scopes) : IEventHandler<ProductDeletedEvent>
{
    public async Task HandleAsync(ProductDeletedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var items = await db.Set<StockItem>().Where(s => s.ProductId == e.ProductId).ToListAsync(ct);
        if (items.Count == 0) return;

        db.Set<StockItem>().RemoveRange(items);
        await db.SaveChangesAsync(ct);
    }
}
