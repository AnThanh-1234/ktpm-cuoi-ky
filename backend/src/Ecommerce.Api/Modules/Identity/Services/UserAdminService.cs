using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Ecommerce.Api.Modules.Identity.Services;

public sealed record UserSummary(
    string Id, string Name, string Email, string Role, bool IsLocked, DateTime CreatedAt);

public sealed class UserListQuery : PageOptions
{
    public string? Keyword { get; set; }
    public string? Role { get; set; }
}

public sealed class UserAdminService(AppDbContext db, IMemoryCache cache)
{
    private DbSet<User> Users => db.Set<User>();

    public async Task<PageDto<UserSummary>> ListAsync(UserListQuery query, CancellationToken ct)
    {
        var q = Users.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(query.Role)) q = q.Where(u => u.Role == query.Role);
        if (!string.IsNullOrWhiteSpace(query.Keyword))
        {
            var k = query.Keyword.Trim().ToLowerInvariant();
            q = q.Where(u => u.Email.Contains(k) || u.Name.ToLower().Contains(k));
        }

        return await q.OrderByDescending(u => u.CreatedAt).ThenBy(u => u.Email)
            .Select(u => new UserSummary(u.Id.ToString(), u.Name, u.Email, u.Role, u.IsLocked, u.CreatedAt))
            .ToPageAsync(query, ct);
    }
    public async Task SetLockedAsync(Guid id, bool locked, Guid actorId, CancellationToken ct)
    {
        var user = await Users.FirstOrDefaultAsync(u => u.Id == id, ct)
                   ?? throw ApiException.NotFound("user");

        if (locked && (user.Id == actorId || user.Role == Roles.Admin))
            throw ApiException.Forbidden();

        user.SetLocked(locked);
        await db.SaveChangesAsync(ct);
        cache.Remove(IdentityModule.LockedCacheKey(id));
    }
}
