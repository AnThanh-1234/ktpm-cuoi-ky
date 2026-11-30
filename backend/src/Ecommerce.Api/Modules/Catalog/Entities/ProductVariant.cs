namespace Ecommerce.Api.Modules.Catalog.Entities;

/// <summary>
/// Biến thể / tùy chọn SKU của sản phẩm (lưu mã SKU, giá và tổ hợp thuộc tính).
/// Tồn kho thực tế của biến thể do module Inventory quản lý độc lập (Single Source of Truth).
/// </summary>
public sealed class ProductVariant
{
    private ProductVariant() { }

    public Guid Id { get; private set; }
    public Guid ProductId { get; private set; }
    public string? Sku { get; private set; }
    public decimal Price { get; private set; }
    public Dictionary<string, string> Attributes { get; private set; } = new();
    public int SortOrder { get; private set; }

    public static ProductVariant Create(
        Guid productId, string? sku, decimal price, Dictionary<string, string> attributes, int sortOrder)
    {
        ArgumentOutOfRangeException.ThrowIfLessThanOrEqual(price, 0m);
        ArgumentOutOfRangeException.ThrowIfNegative(sortOrder);

        return new ProductVariant
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            Sku = string.IsNullOrWhiteSpace(sku) ? null : sku.Trim(),
            Price = price,
            Attributes = new Dictionary<string, string>(attributes),
            SortOrder = sortOrder,
        };
    }

    public void Update(string? sku, decimal price, Dictionary<string, string> attributes, int sortOrder)
    {
        ArgumentOutOfRangeException.ThrowIfLessThanOrEqual(price, 0m);
        ArgumentOutOfRangeException.ThrowIfNegative(sortOrder);

        Sku = string.IsNullOrWhiteSpace(sku) ? null : sku.Trim();
        Price = price;
        Attributes = new Dictionary<string, string>(attributes);
        SortOrder = sortOrder;
    }
}
