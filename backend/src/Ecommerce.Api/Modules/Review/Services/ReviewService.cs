using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Review.Contracts;
using Microsoft.EntityFrameworkCore;
using ReviewEntity = Ecommerce.Api.Modules.Review.Entities.Review;

namespace Ecommerce.Api.Modules.Review.Services;

/// <summary>
/// Đánh giá sản phẩm. Chỉ khách đã mua (Ordering) mới được đánh giá, mỗi khách một đánh giá cho mỗi sản phẩm.
/// Module chỉ dùng Contracts của Catalog, Ordering, Identity.
/// </summary>
public sealed class ReviewService(
    AppDbContext db,
    ICatalogService catalog,
    IPurchaseVerifier purchases,
    IUserNameReader names,
    IConfiguration config,
    TimeProvider clock)
{
    private DbSet<ReviewEntity> Reviews => db.Set<ReviewEntity>();

    /// <summary><c>Review:RequireDelivered</c> (mặc định true): chỉ đơn đã giao mới được đánh giá; đặt false ở Development để demo.</summary>
    private bool RequireDelivered => config.GetValue("Review:RequireDelivered", true);

    public async Task<PageDto<ReviewDto>> ListAsync(
        Guid productId, PageOptions page, Guid? viewerId, CancellationToken ct)
    {
        var rows = await Reviews.AsNoTracking()
            .Where(r => r.ProductId == productId)
            .OrderByDescending(r => r.CreatedAt).ThenBy(r => r.Id)
            .ToPageAsync(page, ct);

        var map = await names.GetNamesAsync(rows.Data.Select(r => r.CustomerId), ct);
        return rows.Map(r => ToDto(r, map.GetValueOrDefault(r.CustomerId), viewerId));
    }

    public async Task<ReviewSummaryDto> SummaryAsync(Guid productId, CancellationToken ct)
    {
        var groups = await Reviews.AsNoTracking()
            .Where(r => r.ProductId == productId)
            .GroupBy(r => r.Rating)
            .Select(g => new { Rating = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        var distribution = new int[5];
        foreach (var g in groups) distribution[g.Rating - 1] = g.Count;
        var total = distribution.Sum();
        var average = total == 0
            ? 0
            : Math.Round(distribution.Select((c, i) => c * (i + 1.0)).Sum() / total, 1);
        return new ReviewSummaryDto(average, total, distribution);
    }

    public async Task<MyReviewDto> GetMineAsync(Guid customerId, Guid productId, CancellationToken ct)
    {
        var mine = await Reviews.AsNoTracking()
            .FirstOrDefaultAsync(r => r.ProductId == productId && r.CustomerId == customerId, ct);
        if (mine is not null)
        {
            var map = await names.GetNamesAsync([customerId], ct);
            return new MyReviewDto(false, ToDto(mine, map.GetValueOrDefault(customerId), customerId));
        }

        var canReview = await purchases.HasPurchasedAsync(customerId, productId, RequireDelivered, ct);
        return new MyReviewDto(canReview, null);
    }

    public async Task<ReviewDto> CreateAsync(Guid customerId, Guid productId, SaveReviewRequest request, CancellationToken ct)
    {
        _ = await catalog.GetProductAsync(productId, ct) ?? throw ApiException.NotFound("product");

        if (await Reviews.AnyAsync(r => r.ProductId == productId && r.CustomerId == customerId, ct))
            throw ApiException.ConflictWithCode(MessageCodes.AlreadyExists, "review");

        if (!await purchases.HasPurchasedAsync(customerId, productId, RequireDelivered, ct))
            throw new ApiException(new ApiError(MessageCodes.NotPurchased), StatusCodes.Status403Forbidden);

        var review = ReviewEntity.Create(productId, customerId, request.Rating, request.Comment, clock.GetUtcNow());
        Reviews.Add(review);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)   // hai request song song: chỉ mục unique (product, customer) thắng
        {
            throw ApiException.Conflict();
        }

        var map = await names.GetNamesAsync([customerId], ct);
        return ToDto(review, map.GetValueOrDefault(customerId), customerId);
    }

    public async Task<ReviewDto> UpdateMineAsync(Guid customerId, Guid productId, SaveReviewRequest request, CancellationToken ct)
    {
        var review = await FindMineAsync(customerId, productId, ct);
        review.Update(request.Rating, request.Comment, clock.GetUtcNow());
        await db.SaveChangesAsync(ct);

        var map = await names.GetNamesAsync([customerId], ct);
        return ToDto(review, map.GetValueOrDefault(customerId), customerId);
    }

    public async Task DeleteMineAsync(Guid customerId, Guid productId, CancellationToken ct)
    {
        Reviews.Remove(await FindMineAsync(customerId, productId, ct));
        await db.SaveChangesAsync(ct);
    }

    /// <summary>Admin gỡ đánh giá vi phạm.</summary>
    public async Task DeleteAsAdminAsync(Guid reviewId, CancellationToken ct)
    {
        var review = await Reviews.FirstOrDefaultAsync(r => r.Id == reviewId, ct)
                     ?? throw ApiException.NotFound("review");
        Reviews.Remove(review);
        await db.SaveChangesAsync(ct);
    }

    private async Task<ReviewEntity> FindMineAsync(Guid customerId, Guid productId, CancellationToken ct)
        => await Reviews.FirstOrDefaultAsync(r => r.ProductId == productId && r.CustomerId == customerId, ct)
           ?? throw ApiException.NotFound("review");

    private static ReviewDto ToDto(ReviewEntity r, string? name, Guid? viewerId)
        => new(r.Id, r.ProductId, MaskName(name), r.Rating, r.Comment, r.CreatedAt, viewerId == r.CustomerId);

    /// <summary>Che tên để bảo vệ riêng tư: "Nguyễn Văn An" → "N***n".</summary>
    internal static string MaskName(string? name)
    {
        var n = (name ?? "").Trim();
        if (n.Length == 0) return "***";
        if (n.Length <= 2) return n[0] + "***";
        return $"{n[0]}***{n[^1]}";
    }
}
