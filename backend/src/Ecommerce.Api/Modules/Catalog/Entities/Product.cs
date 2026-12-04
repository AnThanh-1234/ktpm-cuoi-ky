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
    public List<string> ImageUrls { get; private set; } = [];
    public bool IsHidden { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }

    /// <summary>Khởi tạo mới sản phẩm, kiểm tra điều kiện hợp lệ và phát ProductCreatedEvent cho Inventory.</summary>
    public static Product Create(Guid sellerId, Guid categoryId, string name, string? description,
        decimal price, string? imageUrl, int initialStock, IEnumerable<string>? imageUrls = null,
        Guid? id = null, IReadOnlyList<InitialVariantStock>? variantStocks = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentOutOfRangeException.ThrowIfLessThanOrEqual(price, 0m);
        ArgumentOutOfRangeException.ThrowIfNegative(initialStock);

        var images = NormalizeImages(imageUrls, imageUrl);
        var p = new Product
        {
            Id = id ?? Guid.NewGuid(),
            SellerId = sellerId,
            CategoryId = categoryId,
            Name = name.Trim(),
            Description = description?.Trim(),
            Price = price,
            ImageUrl = images.FirstOrDefault(),
            ImageUrls = images,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow,
        };
        p.Raise(new ProductCreatedEvent(p.Id, sellerId, initialStock, variantStocks));
        return p;
    }

    /// <summary>Cập nhật thông tin mô tả, giá, danh mục và album ảnh của sản phẩm (không đụng tồn kho).</summary>
    public void Update(Guid categoryId, string name, string? description, decimal price,
        string? imageUrl, IEnumerable<string>? imageUrls = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentOutOfRangeException.ThrowIfLessThanOrEqual(price, 0m);

        var images = NormalizeImages(imageUrls, imageUrl);
        CategoryId = categoryId;
        Name = name.Trim();
        Description = description?.Trim();
        Price = price;
        ImageUrl = images.FirstOrDefault();
        ImageUrls = images;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    /// <summary>Chuẩn hóa danh sách ảnh: bỏ rỗng, loại trùng, lấy tối đa 10 ảnh (fallback về imageUrl đơn nếu rỗng).</summary>
    private static List<string> NormalizeImages(IEnumerable<string>? imageUrls, string? fallbackUrl)
    {
        var list = (imageUrls ?? [])
            .Select(u => u?.Trim())
            .Where(u => !string.IsNullOrWhiteSpace(u))
            .Select(u => u!)
            .Distinct()
            .Take(10)
            .ToList();
        if (list.Count == 0 && !string.IsNullOrWhiteSpace(fallbackUrl))
            list.Add(fallbackUrl.Trim());
        return list;
    }

    /// <summary>Bật/tắt trạng thái ẩn sản phẩm khỏi gian hàng công khai (Admin sử dụng).</summary>
    public void SetHidden(bool hidden)
    {
        IsHidden = hidden;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    /// <summary>Phát 1 sự kiện gom toàn bộ biến thể mới thêm và bị gỡ trong đợt cập nhật để Inventory xử lý hàng loạt.</summary>
    public void NotifyVariantsSynced(
        IReadOnlyList<InitialVariantStock> addedVariants,
        IReadOnlyList<Guid> removedVariantIds)
    {
        if (addedVariants.Count == 0 && removedVariantIds.Count == 0) return;
        Raise(new ProductVariantsSyncedEvent(Id, addedVariants, removedVariantIds));
    }

    /// <summary>Gọi trước khi xóa để phát event (Inventory dọn toàn bộ dòng tồn kho).</summary>
    public void MarkDeleted() => Raise(new ProductDeletedEvent(Id, SellerId));
}
