using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Paging;

namespace Ecommerce.Api.Modules.Catalog.Contracts;

// Chủ module: B. Sửa file này phải báo B trong PR.

public sealed record ProductVariantDto(
    Guid Id,
    Guid ProductId,
    string? Sku,
    decimal Price,
    IReadOnlyDictionary<string, string> Attributes,
    string? ImageUrl = null)
{
    /// <summary>Hiển thị nhãn gọn của tổ hợp biến thể (vd: "Size: M · Màu: Đen").</summary>
    public string FormatLabel()
        => string.Join(" · ", Attributes.Select(kv => $"{kv.Key}: {kv.Value}"));
}

public sealed record ProductDto(
    Guid Id,
    Guid SellerId,
    Guid CategoryId,
    string Name,
    decimal Price,
    bool IsHidden,
    IReadOnlyList<ProductVariantDto>? Variants = null);

/// <summary>Module khác (Cart, Ordering, Inventory) đọc sản phẩm qua interface này.</summary>
public interface ICatalogService
{
    /// <summary>Lấy thông tin cơ bản (kèm biến thể) của 1 sản phẩm theo Id; trả null nếu không tồn tại.</summary>
    Task<ProductDto?> GetProductAsync(Guid productId, CancellationToken ct = default);
    /// <summary>Lấy hàng loạt thông tin cơ bản (kèm biến thể) của nhiều sản phẩm theo danh sách Id.</summary>
    Task<IReadOnlyList<ProductDto>> GetProductsAsync(IEnumerable<Guid> productIds, CancellationToken ct = default);
}

/// <summary>Composite: Category (composite) và ProductLeaf (leaf).</summary>
public interface ICategoryNode
{
    IReadOnlyList<Guid> ProductIds { get; }
    int ProductCount { get; }
}

public sealed record InitialVariantStock(Guid VariantId, int InitialStock);

public sealed record ProductDeletedEvent(Guid ProductId, Guid SellerId) : DomainEvent;

/// <summary>Phát khi tạo sản phẩm; Inventory nghe để tạo dòng tồn kho ban đầu (sản phẩm đơn hoặc từng biến thể).</summary>
public sealed record ProductCreatedEvent(
    Guid ProductId,
    Guid SellerId,
    int InitialStock,
    IReadOnlyList<InitialVariantStock>? VariantStocks = null) : DomainEvent;

/// <summary>
/// Phát 1 lần duy nhất cho mỗi đợt cập nhật biến thể của sản phẩm; Inventory xử lý hàng loạt
/// (chỉ INSERT biến thể mới và DELETE biến thể bị gỡ — không bao giờ ghi đè tồn kho cũ).
/// </summary>
public sealed record ProductVariantsSyncedEvent(
    Guid ProductId,
    IReadOnlyList<InitialVariantStock> AddedVariants,
    IReadOnlyList<Guid> RemovedVariantIds) : DomainEvent;

// ---- API (FE) ----

public sealed record ProductVariantResponse(
    Guid Id,
    string? Sku,
    decimal Price,
    int Stock,
    IReadOnlyDictionary<string, string> Attributes,
    string? ImageUrl = null);

public sealed class ProductVariantRequest
{
    public Guid? Id { get; set; }
    [StringLength(64)] public string? Sku { get; set; }
    /// <summary>Nếu bỏ trống sẽ dùng giá gốc của sản phẩm.</summary>
    [Range(0.01, 1_000_000_000)] public decimal? Price { get; set; }
    [Range(0, 100_000)] public int Stock { get; set; }
    [StringLength(500)] public string? ImageUrl { get; set; }
    public Dictionary<string, string>? Attributes { get; set; }
}

public sealed record ProductShopResponse(
    Guid SellerId,
    string Name,
    int ProductCount,
    DateTime JoinedAt);

public sealed record ProductResponse(
    Guid Id,
    Guid SellerId,
    Guid CategoryId,
    string? CategoryName,
    string Name,
    string? Description,
    decimal Price,
    string? ImageUrl,
    IReadOnlyList<string> ImageUrls,
    IReadOnlyList<ProductVariantResponse> Variants,
    bool IsHidden,
    int Stock,
    DateTimeOffset CreatedAt,
    ProductShopResponse? Shop = null);

public sealed class ProductRequest
{
    [Required, StringLength(200, MinimumLength = 2)] public string? Name { get; set; }
    [Required, StringLength(2000, MinimumLength = 1)] public string? Description { get; set; }
    [Range(0.01, 1_000_000_000)] public decimal Price { get; set; }
    [Required] public Guid? CategoryId { get; set; }
    [StringLength(500)] public string? ImageUrl { get; set; }
    [MaxLength(10)] public List<string>? ImageUrls { get; set; }
    /// <summary>Tối đa 2 nhóm tùy chọn (mỗi nhóm tối đa 10 giá trị -> tối đa 100 SKU).</summary>
    [MaxLength(100)] public List<ProductVariantRequest>? Variants { get; set; }
    /// <summary>Tồn kho ban đầu (chỉ dùng khi tạo sản phẩm không có biến thể).</summary>
    [Range(0, 100_000)] public int Stock { get; set; }
}

public sealed class ProductListQuery : PageOptions
{
    [StringLength(100)] public string? Keyword { get; set; }
    /// <summary>Lọc theo danh mục, gồm cả danh mục con (Composite).</summary>
    public Guid? CategoryId { get; set; }
    /// <summary>Lọc sản phẩm công khai theo cửa hàng (người bán).</summary>
    public Guid? SellerId { get; set; }
}

public sealed record CategoryResponse(Guid Id, Guid? ParentId, string Name, int ProductCount, IReadOnlyList<CategoryResponse> Children);

public sealed class CategoryRequest
{
    [Required, StringLength(100, MinimumLength = 2)] public string? Name { get; set; }
    public Guid? ParentId { get; set; }
}
