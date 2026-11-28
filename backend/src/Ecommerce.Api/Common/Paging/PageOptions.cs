using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Common.Paging;

/// <summary>
/// Tham số phân trang dùng chung (query string <c>?page=1&amp;take=20</c>), giống <c>PageOptionsDto</c> của SSR.
/// Sai giá trị trả 422 theo trường (vd <c>page</c> = 0 → MSE00042). Danh sách có thêm bộ lọc thì kế thừa lớp này:
/// <code>public sealed class UserListQuery : PageOptions { public string? Keyword { get; set; } }</code>
/// </summary>
public class PageOptions
{
    public const int DefaultTake = 20;
    public const int MaxTake = 50;

    /// <summary>Trang cần lấy, bắt đầu từ 1.</summary>
    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    /// <summary>Số dòng mỗi trang (tối đa 50).</summary>
    [Range(1, MaxTake)]
    public int Take { get; set; } = DefaultTake;

    public int Skip => (Page - 1) * Take;
}
