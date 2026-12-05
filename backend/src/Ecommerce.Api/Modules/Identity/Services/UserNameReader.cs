using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Identity.Services;

public sealed class UserNameReader(AppDbContext db) : IUserNameReader
{
    public async Task<IReadOnlyDictionary<Guid, string>> GetNamesAsync(
        IEnumerable<Guid> userIds, CancellationToken ct = default)
    {
        var ids = userIds.Distinct().ToArray();
        if (ids.Length == 0) return new Dictionary<Guid, string>();
        return await db.Set<User>().AsNoTracking()
            .Where(u => ids.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id, u => u.Name, ct);
    }
}
