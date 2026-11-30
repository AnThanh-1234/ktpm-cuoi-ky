using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Modules.Catalog.Contracts;

namespace Ecommerce.Api.Modules.Catalog.Entities;

public sealed class Product : AggregateRoot
{
    private Product() { }

    public Guid Id { get; private set; }
    public Guid SellerId { get; private set; }
    public Guid CategoryId { get; private set; }
    public string Name { get; private set; } = "";
    public string? Description { get; private set; }
    public decimal Price { get; private set; }
    public string? ImageUrl { get; private set; }
    public bool IsHidden { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }

    public static Product Create(Guid sellerId, Guid categoryId, string name, string? description,
        decimal price, string? imageUrl, int initialStock)
    {
        var p = new Product
        {
            Id = Guid.NewGuid(),
            SellerId = sellerId,
            CategoryId = categoryId,
            Name = name.Trim(),
            Description = description?.Trim(),
            Price = price,
            ImageUrl = imageUrl?.Trim(),
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow,
        };
        p.Raise(new ProductCreatedEvent(p.Id, sellerId, initialStock));
        return p;
    }

    public void Update(Guid categoryId, string name, string? description, decimal price, string? imageUrl)
    {
        CategoryId = categoryId;
        Name = name.Trim();
        Description = description?.Trim();
        Price = price;
        ImageUrl = imageUrl?.Trim();
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    public void SetHidden(bool hidden)
    {
        IsHidden = hidden;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    /// <summary>Gọi trước khi xóa để phát event (Inventory dọn dòng tồn kho).</summary>
    public void MarkDeleted() => Raise(new ProductDeletedEvent(Id, SellerId));
}
