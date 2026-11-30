using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Paging;

namespace Ecommerce.Api.Modules.Catalog.Contracts;

// Chủ module: B. Sửa file này phải báo B trong PR.

public sealed record ProductDto(Guid Id, Guid SellerId, Guid CategoryId, string Name, decimal Price, bool IsHidden);

/// <summary>Module khác (Cart, Ordering) đọc sản phẩm qua interface này.</summary>
public interface ICatalogService
{
    Task<ProductDto?> GetProductAsync(Guid productId, CancellationToken ct = default);
    Task<IReadOnlyList<ProductDto>> GetProductsAsync(IEnumerable<Guid> productIds, CancellationToken ct = default);
}

/// <summary>Composite: Category (composite) và ProductLeaf (leaf).</summary>
public interface ICategoryNode
{
    IReadOnlyList<Guid> ProductIds { get; }
    int ProductCount { get; }
}

public sealed record ProductDeletedEvent(Guid ProductId, Guid SellerId) : DomainEvent;

/// <summary>Phát khi tạo sản phẩm; Inventory nghe để tạo dòng tồn kho với số lượng ban đầu.</summary>
public sealed record ProductCreatedEvent(Guid ProductId, Guid SellerId, int InitialStock) : DomainEvent;

// ---- API (FE) ----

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
    bool IsHidden,
    int Stock,
    DateTimeOffset CreatedAt);

public sealed class ProductRequest
{
    [Required, StringLength(200, MinimumLength = 2)] public string? Name { get; set; }
    [StringLength(2000)] public string? Description { get; set; }
    [Range(0.01, 1_000_000_000)] public decimal Price { get; set; }
    [Required] public Guid? CategoryId { get; set; }
    [StringLength(500)] public string? ImageUrl { get; set; }
    [MaxLength(10)] public List<string>? ImageUrls { get; set; }
    /// <summary>Tồn kho ban đầu (chỉ dùng khi tạo).</summary>
    [Range(0, 100_000)] public int Stock { get; set; }
}

public sealed class ProductListQuery : PageOptions
{
    [StringLength(100)] public string? Keyword { get; set; }
    /// <summary>Lọc theo danh mục, gồm cả danh mục con (Composite).</summary>
    public Guid? CategoryId { get; set; }
}

public sealed record CategoryResponse(Guid Id, Guid? ParentId, string Name, int ProductCount, IReadOnlyList<CategoryResponse> Children);

public sealed class CategoryRequest
{
    [Required, StringLength(100, MinimumLength = 2)] public string? Name { get; set; }
    public Guid? ParentId { get; set; }
}
