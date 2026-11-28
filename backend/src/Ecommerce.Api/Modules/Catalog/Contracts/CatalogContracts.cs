using Ecommerce.Api.Common.Events;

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
