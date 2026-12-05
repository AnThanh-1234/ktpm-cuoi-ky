using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Common.Paging;

public class PageOptions
{
    public const int DefaultTake = 20;
    public const int MaxTake = 50;

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, MaxTake)]
    public int Take { get; set; } = DefaultTake;

    public int Skip => (Page - 1) * Take;
}
