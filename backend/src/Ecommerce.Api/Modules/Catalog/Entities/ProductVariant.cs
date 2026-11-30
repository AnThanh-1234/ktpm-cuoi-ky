namespace Ecommerce.Api.Modules.Catalog.Entities;

/// <summary>Biến thể / tùy chọn của sản phẩm (có giá, tồn kho và bộ thuộc tính riêng).</summary>
public sealed class ProductVariant
{
    private ProductVariant() { }

    public Guid Id { get; private set; }
    public Guid ProductId { get; private set; }
    public string? Sku { get; private set; }
    public decimal Price { get; private set; }
    public int Stock { get; private set; }
    public Dictionary<string, string> Attributes { get; private set; } = new();
    public int SortOrder { get; private set; }

    public static ProductVariant Create(
        Guid productId, string? sku, decimal price, int stock, Dictionary<string, string> attributes, int sortOrder) => new()
    {
        Id = Guid.NewGuid(),
        ProductId = productId,
        Sku = string.IsNullOrWhiteSpace(sku) ? null : sku.Trim(),
        Price = price,
        Stock = stock,
        Attributes = new Dictionary<string, string>(attributes),
        SortOrder = sortOrder,
    };

    public void Update(string? sku, decimal price, int stock, Dictionary<string, string> attributes, int sortOrder)
    {
        Sku = string.IsNullOrWhiteSpace(sku) ? null : sku.Trim();
        Price = price;
        Stock = stock;
        Attributes = new Dictionary<string, string>(attributes);
        SortOrder = sortOrder;
    }
}
