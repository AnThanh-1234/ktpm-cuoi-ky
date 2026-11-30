namespace Ecommerce.Api.Modules.Inventory.Entities;

/// <summary>Tồn kho của một sản phẩm. Không có FK sang Catalog (khác module); Inventory tự dọn khi nghe ProductDeletedEvent.</summary>
public sealed class StockItem
{
    private StockItem() { }

    public Guid ProductId { get; private set; }
    public int Quantity { get; private set; }

    public static StockItem Create(Guid productId, int quantity) => new() { ProductId = productId, Quantity = quantity };
    public void Set(int quantity) => Quantity = quantity;
}
