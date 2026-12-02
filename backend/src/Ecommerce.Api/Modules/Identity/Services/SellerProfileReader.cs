using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Identity.Services;

public sealed class SellerProfileReader(AppDbContext db) : ISellerProfileReader
{
    public async Task<SellerShopDto?> GetShopAsync(Guid sellerId, CancellationToken ct = default)
        => await db.Set<User>().AsNoTracking()
            .Where(u => u.Id == sellerId && u.Role == Roles.Seller && !u.IsLocked)
            .Select(u => new SellerShopDto(u.Id, u.Name, u.CreatedAt))
            .FirstOrDefaultAsync(ct);
}
