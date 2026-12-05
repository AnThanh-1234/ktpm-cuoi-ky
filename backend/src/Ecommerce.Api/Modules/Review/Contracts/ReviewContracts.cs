using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Modules.Review.Contracts;

// Chủ module: A (module bổ sung: đánh giá và xếp hạng sản phẩm).

/// <summary>Tạo hoặc sửa đánh giá: 1–5 sao, nhận xét tùy chọn.</summary>
public sealed class SaveReviewRequest
{
    [Range(1, 5)]
    public int Rating { get; init; }

    [StringLength(1000)]
    public string? Comment { get; init; }
}

/// <summary>Một đánh giá hiển thị công khai. Tên người đánh giá được che (vd "N***n"), không lộ Id.</summary>
public sealed record ReviewDto(
    Guid Id,
    Guid ProductId,
    string CustomerName,
    int Rating,
    string Comment,
    DateTimeOffset CreatedAt,
    bool IsMine);

/// <summary>Tổng hợp: điểm trung bình, tổng số, phân bố theo sao (phần tử 0 = 1 sao ... phần tử 4 = 5 sao).</summary>
public sealed record ReviewSummaryDto(double Average, int Count, IReadOnlyList<int> Distribution);

/// <summary>Trạng thái của người xem với sản phẩm: có được đánh giá không, và đánh giá của chính họ nếu có.</summary>
public sealed record MyReviewDto(bool CanReview, ReviewDto? Review);
