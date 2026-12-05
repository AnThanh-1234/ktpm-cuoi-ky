using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Modules.Review.Contracts;


public sealed class SaveReviewRequest
{
    [Range(1, 5)]
    public int Rating { get; init; }

    [StringLength(1000)]
    public string? Comment { get; init; }
}

public sealed record ReviewDto(
    Guid Id,
    Guid ProductId,
    string CustomerName,
    int Rating,
    string Comment,
    DateTimeOffset CreatedAt,
    bool IsMine);

public sealed record ReviewSummaryDto(double Average, int Count, IReadOnlyList<int> Distribution);

public sealed record MyReviewDto(bool CanReview, ReviewDto? Review);
