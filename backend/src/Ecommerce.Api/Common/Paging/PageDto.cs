namespace Ecommerce.Api.Common.Paging;

public sealed class PageDto<T>
{
    public int Page { get; }
    public int Take { get; }
    public int TotalItem { get; }
    public int TotalPage { get; }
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

    public PageDto<TOut> Map<TOut>(Func<T, TOut> map)
        => new(Data.Select(map).ToList(), new PageOptions { Page = Page, Take = Take }, TotalItem);
}
