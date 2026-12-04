using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Modules.Catalog.Contracts;

namespace Ecommerce.Api.Modules.Catalog.Entities;

/// <summary>
/// Aggregate Root đại diện cho sản phẩm trong module Catalog.
/// Lưu thông tin cơ bản, danh mục, album ảnh và phát các Domain Event vòng đời
/// (<see cref="ProductCreatedEvent"/>, <see cref="ProductVariantsSyncedEvent"/>, <see cref="ProductDeletedEvent"/>)
/// để module Inventory tự đồng bộ tồn kho qua EventBus mà không phụ thuộc trực tiếp vào nhau.
/// </summary>
public sealed class Product : AggregateRoot
{
    private Product() { }

    public Guid Id { get; private set; }
    public Guid SellerId { get; private set; }
    public Guid CategoryId { get; private set; }
    public string Name { get; private set; } = "";
    public string? Description { get; private set; }
    public decimal Price { get; private set; }
    /// <summary>Ảnh đại diện chính (luôn đồng bộ bằng phần tử đầu tiên của <see cref="ImageUrls"/>).</summary>
    public string? ImageUrl { get; private set; }
    /// <summary>Album tối đa 10 ảnh sản phẩm (lưu dạng JSON trong DB).</summary>
    public List<string> ImageUrls { get; private set; } = [];
    /// <summary>Cờ ẩn do Admin kiểm duyệt; sản phẩm bị ẩn sẽ không hiện với khách Public.</summary>
    public bool IsHidden { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }

    /// <summary>
    /// Factory khởi tạo mới một sản phẩm: kiểm tra các bất biến miền (tên không rỗng, giá &gt; 0, tồn ban đầu &gt;= 0),
    /// chuẩn hóa album ảnh và đăng ký sự kiện <see cref="ProductCreatedEvent"/> để Inventory tạo dòng tồn kho sau khi commit DB.
    /// </summary>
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
        // Ghi nhận Domain Event; DomainEventInterceptor sẽ phát sự kiện này ngay sau khi SaveChangesAsync commit thành công.
        p.Raise(new ProductCreatedEvent(p.Id, sellerId, initialStock, variantStocks));
        return p;
    }

    /// <summary>
    /// Cập nhật thông tin mô tả, giá gốc, danh mục và album ảnh của sản phẩm.
    /// Lưu ý: tuyệt đối không chạm vào số lượng tồn kho (Inventory là nguồn sự thật duy nhất).
    /// </summary>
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

    /// <summary>
    /// Chuẩn hóa danh sách URL ảnh: cắt khoảng trắng, bỏ phần tử rỗng, loại bỏ URL trùng, giới hạn tối đa 10 ảnh.
    /// Nếu <paramref name="imageUrls"/> rỗng nhưng có <paramref name="fallbackUrl"/> (tương thích ngược client cũ) thì lấy nó làm ảnh duy nhất.
    /// </summary>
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

    /// <summary>Bật hoặc tắt trạng thái ẩn sản phẩm khỏi gian hàng công khai (dùng cho thao tác kiểm duyệt của Admin).</summary>
    public void SetHidden(bool hidden)
    {
        IsHidden = hidden;
        UpdatedAt = DateTimeOffset.UtcNow;
    }

    /// <summary>
    /// Phát duy nhất 1 sự kiện bulk <see cref="ProductVariantsSyncedEvent"/> gom toàn bộ biến thể vừa thêm mới
    /// và vừa bị gỡ trong lần sửa sản phẩm, để Inventory chỉ tạo/xóa đúng 1 lượt (không ghi đè tồn kho biến thể cũ).
    /// </summary>
    public void NotifyVariantsSynced(
        IReadOnlyList<InitialVariantStock> addedVariants,
        IReadOnlyList<Guid> removedVariantIds)
    {
        if (addedVariants.Count == 0 && removedVariantIds.Count == 0) return;
        Raise(new ProductVariantsSyncedEvent(Id, addedVariants, removedVariantIds));
    }

    /// <summary>Đánh dấu sản phẩm sắp bị xóa bằng cách phát <see cref="ProductDeletedEvent"/> để Inventory dọn sạch toàn bộ tồn kho.</summary>
    public void MarkDeleted() => Raise(new ProductDeletedEvent(Id, SellerId));
}
