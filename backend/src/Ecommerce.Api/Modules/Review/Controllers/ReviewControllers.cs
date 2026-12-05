using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Review.Contracts;
using Ecommerce.Api.Modules.Review.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Review.Controllers;

public sealed record ReviewResponse(int StatusCode, object Message, ReviewDto Data);
public sealed record ReviewPageResponse(int StatusCode, object Message, PageDto<ReviewDto> Data);
public sealed record ReviewSummaryResponse(int StatusCode, object Message, ReviewSummaryDto Data);
public sealed record MyReviewResponse(int StatusCode, object Message, MyReviewDto Data);

[Route("products/{productId:guid}/reviews")]
public sealed class ReviewsController(ReviewService reviews, ICurrentUser user) : ApiControllerBase
{
    /// <summary>Danh sách đánh giá, mới nhất trước (công khai).</summary>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ReviewPageResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> List(Guid productId, [FromQuery] PageOptions query, CancellationToken ct)
        => Success(await reviews.ListAsync(productId, query, user.IsAuthenticated ? user.Id : null, ct));

    /// <summary>Điểm trung bình và phân bố theo sao (công khai).</summary>
    [HttpGet("summary")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ReviewSummaryResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Summary(Guid productId, CancellationToken ct)
        => Success(await reviews.SummaryAsync(productId, ct));

    /// <summary>Đánh giá của chính khách và việc họ có được đánh giá hay không.</summary>
    [HttpGet("mine")]
    [Authorize(Roles = Roles.Customer)]
    [ProducesResponseType(typeof(MyReviewResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Mine(Guid productId, CancellationToken ct)
        => Success(await reviews.GetMineAsync(user.Id, productId, ct));

    [HttpPost]
    [Authorize(Roles = Roles.Customer)]
    [ProducesResponseType(typeof(ReviewResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Create(Guid productId, SaveReviewRequest request, CancellationToken ct)
        => Created(await reviews.CreateAsync(user.Id, productId, request, ct));

    [HttpPut("mine")]
    [Authorize(Roles = Roles.Customer)]
    [ProducesResponseType(typeof(ReviewResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Update(Guid productId, SaveReviewRequest request, CancellationToken ct)
        => Updated(await reviews.UpdateMineAsync(user.Id, productId, request, ct));

    [HttpDelete("mine")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<IActionResult> Remove(Guid productId, CancellationToken ct)
    {
        await reviews.DeleteMineAsync(user.Id, productId, ct);
        return Deleted();
    }
}

/// <summary>Admin gỡ đánh giá vi phạm.</summary>
[Route("admin/reviews")]
[Authorize(Roles = Roles.Admin)]
public sealed class AdminReviewsController(ReviewService reviews) : ApiControllerBase
{
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Remove(Guid id, CancellationToken ct)
    {
        await reviews.DeleteAsAdminAsync(id, ct);
        return Deleted();
    }
}
