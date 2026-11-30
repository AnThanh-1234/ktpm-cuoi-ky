using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Modules.Cart.Contracts;

// Chủ module: C.

public sealed record CartItemDto(Guid ProductId, string Name, decimal UnitPrice, int Quantity)
{
    public bool IsAvailable { get; init; } = true;
}

public sealed record CartDto(Guid CustomerId, IReadOnlyList<CartItemDto> Items)
{
    public int TotalQuantity => Items.Sum(i => i.Quantity);
    public decimal Subtotal => Items.Sum(i => i.UnitPrice * i.Quantity);
}

// The parameterless constructors let MVC use the property validation metadata.
public sealed record AddCartItemRequest(
    [property: Required, NonEmptyProductId] Guid ProductId,
    [property: Range(1, 99)] int Quantity)
{
    public AddCartItemRequest() : this(Guid.Empty, 0) { }
}

public sealed record UpdateCartItemRequest([property: Range(1, 99)] int Quantity)
{
    public UpdateCartItemRequest() : this(0) { }
}

[AttributeUsage(AttributeTargets.Property)]
internal sealed class NonEmptyProductIdAttribute : ValidationAttribute
{
    public override bool IsValid(object? value) => value is Guid id && id != Guid.Empty;
}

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
