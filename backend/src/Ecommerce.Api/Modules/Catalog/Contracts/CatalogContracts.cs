using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Paging;

namespace Ecommerce.Api.Modules.Catalog.Contracts;


public sealed record ProductVariantDto(
    Guid Id,
    Guid ProductId,
    string? Sku,
    decimal Price,
    IReadOnlyDictionary<string, string> Attributes,
    string? ImageUrl = null)
{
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

public interface ICatalogService
{
    Task<ProductDto?> GetProductAsync(Guid productId, CancellationToken ct = default);
    Task<IReadOnlyList<ProductDto>> GetProductsAsync(IEnumerable<Guid> productIds, CancellationToken ct = default);
}

public interface ICategoryNode
{
    IReadOnlyList<Guid> ProductIds { get; }
    int ProductCount { get; }
}

public sealed record InitialVariantStock(Guid VariantId, int InitialStock);

public sealed record ProductDeletedEvent(Guid ProductId, Guid SellerId) : DomainEvent;

public sealed record ProductCreatedEvent(
    Guid ProductId,
    Guid SellerId,
    int InitialStock,
    IReadOnlyList<InitialVariantStock>? VariantStocks = null) : DomainEvent;

public sealed record ProductVariantsSyncedEvent(
    Guid ProductId,
    IReadOnlyList<InitialVariantStock> AddedVariants,
    IReadOnlyList<Guid> RemovedVariantIds) : DomainEvent;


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
    [MaxLength(100)] public List<ProductVariantRequest>? Variants { get; set; }
    [Range(0, 100_000)] public int Stock { get; set; }
}

public sealed class ProductListQuery : PageOptions
{
    [StringLength(100)] public string? Keyword { get; set; }
    public Guid? CategoryId { get; set; }
    public Guid? SellerId { get; set; }
}

public sealed record CategoryResponse(Guid Id, Guid? ParentId, string Name, int ProductCount, IReadOnlyList<CategoryResponse> Children);

public sealed class CategoryRequest
{
    [Required, StringLength(100, MinimumLength = 2)] public string? Name { get; set; }
    public Guid? ParentId { get; set; }
}
