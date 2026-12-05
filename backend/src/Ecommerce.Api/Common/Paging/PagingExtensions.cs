using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Common.Paging;

public static class PagingExtensions
{
    public static async Task<PageDto<T>> ToPageAsync<T>(
        this IQueryable<T> query, PageOptions options, CancellationToken ct = default)
    {
        var total = await query.CountAsync(ct);
        if (total == 0) return new PageDto<T>([], options, 0);

        var items = await query.Skip(options.Skip).Take(options.Take).ToListAsync(ct);
        return new PageDto<T>(items, options, total);
    }
}
