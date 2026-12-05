using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Ordering.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Ordering.Services;

public sealed class PurchaseVerifier(AppDbContext db) : IPurchaseVerifier
{
    public async Task<bool> HasPurchasedAsync(
        Guid customerId, Guid productId, bool deliveredOnly, CancellationToken ct = default)
    {
        OrderStatus[] accepted = deliveredOnly
            ? [OrderStatus.Delivered]
            : [OrderStatus.Paid, OrderStatus.Confirmed, OrderStatus.Shipping, OrderStatus.Delivered];

        return await db.Set<Order>().AsNoTracking()
            .Where(o => o.CustomerId == customerId && accepted.Contains(o.Status))
            .AnyAsync(o => o.Items.Any(i => i.ProductId == productId), ct);
    }
}
