namespace Ecommerce.Api.Modules.Cart.Contracts;

// Chủ module: C.

public sealed record CartItemDto(Guid ProductId, string Name, decimal UnitPrice, int Quantity);

public sealed record CartDto(Guid CustomerId, IReadOnlyList<CartItemDto> Items)
{
    public long TotalQuantity => Items.Sum(i => (long)i.Quantity);
    public decimal Subtotal => Items.Sum(i => i.UnitPrice * i.Quantity);
}

public sealed record AddCartItemRequest(Guid ProductId, int Quantity);

public sealed record UpdateCartItemRequest(int Quantity);

public interface ICartService
{
    Task<CartDto> GetCartAsync(Guid customerId, CancellationToken ct = default);
    Task ClearAsync(Guid customerId, CancellationToken ct = default);
}

/// <summary>Thao tác giỏ hàng của khách. CustomerId lấy từ phiên xác thực.</summary>
public interface ICartItemService
{
    Task<CartDto> AddItemAsync(Guid customerId, AddCartItemRequest request, CancellationToken ct = default);
    Task<CartDto> UpdateItemAsync(Guid customerId, Guid productId, UpdateCartItemRequest request, CancellationToken ct = default);
    Task<CartDto> RemoveItemAsync(Guid customerId, Guid productId, CancellationToken ct = default);
}
