namespace Ecommerce.Api.Modules.Cart.Entities;

public sealed class CartItem(Guid customerId, Guid productId, Guid variantId, int quantity)
{
    public CartItem(Guid customerId, Guid productId, int quantity)
        : this(customerId, productId, Guid.Empty, quantity) { }

    public Guid CustomerId { get; private set; } = customerId;
    public Guid ProductId { get; private set; } = productId;
    /// <summary>Guid.Empty cho sản phẩm đơn; Variant.Id cho sản phẩm có biến thể.</summary>
    public Guid VariantId { get; private set; } = variantId;
    public int Quantity { get; private set; } = quantity;

    public Guid? EffectiveVariantId => VariantId == Guid.Empty ? null : VariantId;

    public static Guid NormalizeVariantKey(Guid? variantId) => variantId ?? Guid.Empty;

    internal void SetQuantity(int quantity) => Quantity = quantity;
}
