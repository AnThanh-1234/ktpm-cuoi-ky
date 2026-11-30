namespace Ecommerce.Api.Modules.Cart.Entities;

public sealed class Cart(Guid customerId)
{
    private readonly List<CartItem> _items = [];

    public Guid CustomerId { get; private set; } = customerId;
    public int Version { get; private set; }
    public IReadOnlyList<CartItem> Items => _items;

    internal void Put(Guid productId, int quantity)
    {
        var item = _items.SingleOrDefault(i => i.ProductId == productId);
        if (item is null) _items.Add(new CartItem(CustomerId, productId, quantity));
        else item.SetQuantity(quantity);
        Version++;
    }

    internal bool Remove(Guid productId)
    {
        var item = _items.SingleOrDefault(i => i.ProductId == productId);
        if (item is null) return false;
        _items.Remove(item);
        Version++;
        return true;
    }

    internal bool Clear()
    {
        if (_items.Count == 0) return false;
        _items.Clear();
        Version++;
        return true;
    }
}
