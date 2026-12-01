namespace Ecommerce.Api.Modules.Inventory.Entities;

/// <summary>
/// Tồn kho của một sản phẩm hoặc biến thể SKU (nguồn sự thật duy nhất về số lượng tồn).
/// VariantId = <see cref="Guid.Empty"/> đại diện cho tồn kho cấp sản phẩm (không có biến thể).
/// Không có FK sang Catalog (khác module); Inventory tự dọn khi nghe domain event từ Catalog.
/// </summary>
public sealed class StockItem
{
    private StockItem() { }

    public Guid ProductId { get; private set; }
    public Guid VariantId { get; private set; }
    public int Quantity { get; private set; }

    public static Guid NormalizeVariantKey(Guid? variantId) => variantId ?? Guid.Empty;

    public static StockItem Create(Guid productId, int quantity, Guid? variantId = null)
    {
        if (quantity < 0) throw new ArgumentOutOfRangeException(nameof(quantity), "Stock quantity cannot be negative.");
        return new StockItem
        {
            ProductId = productId,
            VariantId = NormalizeVariantKey(variantId),
            Quantity = quantity,
        };
    }

    public void Set(int quantity)
    {
        if (quantity < 0) throw new ArgumentOutOfRangeException(nameof(quantity), "Stock quantity cannot be negative.");
        Quantity = quantity;
    }
}
