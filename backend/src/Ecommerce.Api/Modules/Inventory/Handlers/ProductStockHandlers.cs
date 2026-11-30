using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Inventory.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Inventory.Handlers;

// Event được phát từ bên trong SaveChanges của request, nên handler dùng scope + DbContext riêng
// (không SaveChanges lồng trong DbContext đang lưu).

/// <summary>Observer: tạo dòng tồn kho khi Catalog tạo sản phẩm.</summary>
public sealed class CreateStockOnProductCreated(IServiceScopeFactory scopes) : IEventHandler<ProductCreatedEvent>
{
    public async Task HandleAsync(ProductCreatedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        if (await db.Set<StockItem>().AnyAsync(s => s.ProductId == e.ProductId, ct)) return;   // idempotent
        db.Set<StockItem>().Add(StockItem.Create(e.ProductId, e.InitialStock));
        await db.SaveChangesAsync(ct);
    }
}

/// <summary>Observer: đồng bộ tổng tồn kho khi Seller cập nhật tồn kho các biến thể.</summary>
public sealed class SyncStockOnProductStockSynced(IServiceScopeFactory scopes) : IEventHandler<ProductStockSyncedEvent>
{
    public async Task HandleAsync(ProductStockSyncedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var item = await db.Set<StockItem>().FirstOrDefaultAsync(s => s.ProductId == e.ProductId, ct);
        if (item is null) db.Set<StockItem>().Add(StockItem.Create(e.ProductId, e.TotalStock));
        else item.Set(e.TotalStock);
        await db.SaveChangesAsync(ct);
    }
}

/// <summary>Observer: dọn tồn kho khi sản phẩm bị xóa.</summary>
public sealed class RemoveStockOnProductDeleted(IServiceScopeFactory scopes) : IEventHandler<ProductDeletedEvent>
{
    public async Task HandleAsync(ProductDeletedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var item = await db.Set<StockItem>().FirstOrDefaultAsync(s => s.ProductId == e.ProductId, ct);
        if (item is null) return;
        db.Set<StockItem>().Remove(item);
        await db.SaveChangesAsync(ct);
    }
}
