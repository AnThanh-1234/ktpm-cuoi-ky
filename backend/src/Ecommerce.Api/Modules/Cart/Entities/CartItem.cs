namespace Ecommerce.Api.Modules.Cart.Entities;

public sealed class CartItem(Guid customerId, Guid productId, int quantity)
{
    public Guid CustomerId { get; private set; } = customerId;
    public Guid ProductId { get; private set; } = productId;
    public int Quantity { get; private set; } = quantity;

    internal void SetQuantity(int quantity) => Quantity = quantity;
}
