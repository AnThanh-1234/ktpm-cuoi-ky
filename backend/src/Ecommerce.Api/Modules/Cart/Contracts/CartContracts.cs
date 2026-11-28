namespace Ecommerce.Api.Modules.Cart.Contracts;

// Chủ module: C.

public sealed record CartItemDto(Guid ProductId, string Name, decimal UnitPrice, int Quantity);

public sealed record CartDto(Guid CustomerId, IReadOnlyList<CartItemDto> Items)
{
    public decimal Subtotal => Items.Sum(i => i.UnitPrice * i.Quantity);
}

public interface ICartService
{
    Task<CartDto> GetCartAsync(Guid customerId, CancellationToken ct = default);
    Task ClearAsync(Guid customerId, CancellationToken ct = default);
}
