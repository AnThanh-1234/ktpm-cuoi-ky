using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Microsoft.EntityFrameworkCore;
using ReviewEntity = Ecommerce.Api.Modules.Review.Entities.Review;

namespace Ecommerce.Api.Modules.Review.Handlers;

public sealed class RemoveReviewsOnProductDeleted(IServiceScopeFactory scopes) : IEventHandler<ProductDeletedEvent>
{
    public async Task HandleAsync(ProductDeletedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var reviews = await db.Set<ReviewEntity>().Where(r => r.ProductId == e.ProductId).ToListAsync(ct);
        if (reviews.Count == 0) return;
        db.Set<ReviewEntity>().RemoveRange(reviews);
        await db.SaveChangesAsync(ct);
    }
}
