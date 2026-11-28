namespace Ecommerce.Api.Common.Paging;

/// <summary>
/// Kết quả phân trang dùng chung, khớp <c>IPaginate</c> ở FE (DataTable, GridView, Pagination dùng thẳng):
/// <c>{ page, take, totalItem, totalPage, pageRows, hasPreviousPage, hasNextPage, data }</c>.
/// </summary>
public sealed class PageDto<T>
{
    public int Page { get; }
    public int Take { get; }
    public int TotalItem { get; }
    public int TotalPage { get; }
    /// <summary>Số dòng của trang hiện tại.</summary>
    public int PageRows { get; }
    public bool HasPreviousPage { get; }
    public bool HasNextPage { get; }
    public IReadOnlyList<T> Data { get; }

    public PageDto(IReadOnlyList<T> data, PageOptions options, int totalItem)
    {
        Page = options.Page;
        Take = options.Take;
        TotalItem = totalItem;
        TotalPage = (int)Math.Ceiling(totalItem / (double)options.Take);
        PageRows = data.Count;
        HasPreviousPage = Page > 1;
        HasNextPage = Page < TotalPage;
        Data = data;
    }

    /// <summary>Đổi kiểu từng dòng, giữ nguyên thông tin phân trang (vd entity → DTO ở tầng service).</summary>
    public PageDto<TOut> Map<TOut>(Func<T, TOut> map)
        => new(Data.Select(map).ToList(), new PageOptions { Page = Page, Take = Take }, TotalItem);
}
