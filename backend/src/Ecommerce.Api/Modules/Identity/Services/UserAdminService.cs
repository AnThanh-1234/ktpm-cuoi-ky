using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Identity.Services;

public sealed record UserSummary(
    string Id, string Name, string Email, string Role, bool IsLocked, DateTime CreatedAt);

/// <summary>Khớp `IPaginate` của FE (table + pagination dùng thẳng).</summary>
public sealed record Paged<T>(
    IReadOnlyList<T> Data, int Page, int Take, int TotalItem, int TotalPage, bool HasPreviousPage, bool HasNextPage);

/// <summary>Quản lý người dùng cho Admin: danh sách, khóa/mở khóa.</summary>
public sealed class UserAdminService(AppDbContext db)
{
    private DbSet<User> Users => db.Set<User>();

    public async Task<Paged<UserSummary>> ListAsync(
        int page, int pageSize, string? keyword, string? role, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var q = Users.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(role)) q = q.Where(u => u.Role == role);
        if (!string.IsNullOrWhiteSpace(keyword))
        {
            var k = keyword.Trim().ToLowerInvariant();
            q = q.Where(u => u.Email.Contains(k) || u.Name.ToLower().Contains(k));
        }

        var total = await q.CountAsync(ct);
        var items = await q.OrderByDescending(u => u.CreatedAt).ThenBy(u => u.Email)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(u => new UserSummary(u.Id.ToString(), u.Name, u.Email, u.Role, u.IsLocked, u.CreatedAt))
            .ToListAsync(ct);

        var totalPage = (int)Math.Ceiling(total / (double)pageSize);
        return new Paged<UserSummary>(items, page, pageSize, total, totalPage, page > 1, page < totalPage);
    }

    /// <summary>Khóa/mở khóa. Không cho Admin tự khóa mình hay khóa Admin khác.</summary>
    public async Task SetLockedAsync(Guid id, bool locked, Guid actorId, CancellationToken ct)
    {
        var user = await Users.FirstOrDefaultAsync(u => u.Id == id, ct)
                   ?? throw ApiException.NotFound("user");

        if (locked && (user.Id == actorId || user.Role == Roles.Admin))
            throw ApiException.Forbidden();

        user.SetLocked(locked);
        await db.SaveChangesAsync(ct);
    }
}
