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

    /// <summary>Quy đổi VariantId null về Guid.Empty để dùng làm khóa chính kép (ProductId, VariantId) cho sản phẩm đơn.</summary>
    public static Guid NormalizeVariantKey(Guid? variantId) => variantId ?? Guid.Empty;

    /// <summary>Khởi tạo dòng tồn kho mới cho sản phẩm hoặc biến thể (chặn số lượng âm).</summary>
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

    /// <summary>Gán lại số lượng tồn kho mới (chặn giá trị âm).</summary>
    public void Set(int quantity)
    {
        if (quantity < 0) throw new ArgumentOutOfRangeException(nameof(quantity), "Stock quantity cannot be negative.");
        Quantity = quantity;
    }
}
