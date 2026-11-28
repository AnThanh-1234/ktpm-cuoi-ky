using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Common.Paging;

public static class PagingExtensions
{
    /// <summary>
    /// Phân trang một truy vấn: đếm tổng rồi lấy đúng trang. Truyền truy vấn ĐÃ lọc và ĐÃ sắp xếp
    /// (bắt buộc có thứ tự ổn định, nếu không các trang có thể trùng/lệch dòng), và nên <c>Select</c> sang DTO trước.
    /// <code>return await db.Set&lt;Product&gt;().Where(...).OrderBy(p =&gt; p.Name).Select(p =&gt; new Row(...)).ToPageAsync(query, ct);</code>
    /// </summary>
    public static async Task<PageDto<T>> ToPageAsync<T>(
        this IQueryable<T> query, PageOptions options, CancellationToken ct = default)
    {
        var total = await query.CountAsync(ct);
        if (total == 0) return new PageDto<T>([], options, 0);

        var items = await query.Skip(options.Skip).Take(options.Take).ToListAsync(ct);
        return new PageDto<T>(items, options, total);
    }
}
