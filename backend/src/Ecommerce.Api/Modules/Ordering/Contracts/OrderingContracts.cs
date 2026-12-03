using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Paging;
using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Modules.Ordering.Contracts;

// Chủ module: D.

public enum OrderStatus { Pending, Paid, Confirmed, Shipping, Delivered, Cancelled }

public sealed record OrderPlacedEvent(Guid OrderId, Guid CustomerId, decimal Total) : DomainEvent;
public sealed record OrderConfirmedEvent(Guid OrderId, Guid CustomerId) : DomainEvent;
public sealed record OrderCancelledEvent(Guid OrderId, Guid CustomerId) : DomainEvent;

public sealed record CheckoutRequest
{
    [Required, StringLength(500, MinimumLength = 5)]
    public required string Address { get; init; }

    [Required, StringLength(20)]
    public required string PaymentMethod { get; init; }

    [StringLength(50)]
    public string? VoucherCode { get; init; }
}

public sealed record OrderLineResponse(
    Guid ProductId,
    Guid SellerId,
    string ProductName,
    decimal UnitPrice,
    int Quantity,
    decimal LineTotal,
    Guid? VariantId = null,
    string? VariantLabel = null);

public sealed record OrderResponse(
    Guid Id,
    Guid CustomerId,
    string Address,
    OrderStatus Status,
    string PaymentMethod,
    string? PaymentUrl,
    decimal Subtotal,
    decimal ShippingFee,
    decimal ItemsDiscount,
    decimal ShippingDiscount,
    decimal Total,
    DateTimeOffset CreatedAt,
    IReadOnlyList<OrderLineResponse> Items,
    string? TrackingId = null,
    string? PaymentReference = null,
    string? VoucherCode = null);

public sealed record SellerOrderResponse(
    Guid Id,
    string Address,
    OrderStatus Status,
    string PaymentMethod,
    decimal SellerSubtotal,
    DateTimeOffset CreatedAt,
    IReadOnlyList<OrderLineResponse> Items,
    string? TrackingId = null);

public sealed record CheckoutResponse(OrderResponse Order, string? PaymentUrl, string? PaymentReference);

public sealed record UpdateOrderStatusRequest(OrderStatus Status);

public sealed class OrderListQuery : PageOptions { }

/// <summary>Orchestrates checkout across Cart, Catalog, Promotion, Inventory, Shipping, Payment, and Ordering.</summary>
public interface ICheckoutService
{
    Task<CheckoutResponse> CheckoutAsync(
        Guid customerId,
        CheckoutRequest request,
        string? idempotencyKey = null,
        CancellationToken ct = default);
}

/// <summary>Application service for order queries, cancellation, and seller/admin state transitions.</summary>
public interface IOrderService
{
    Task<PageDto<OrderResponse>> ListForCustomerAsync(Guid customerId, OrderListQuery query, CancellationToken ct = default);
    Task<OrderResponse> GetForCustomerAsync(Guid customerId, Guid orderId, CancellationToken ct = default);
    Task<OrderResponse> GetByIdAsync(Guid orderId, CancellationToken ct = default);
    Task SetTrackingIdAsync(Guid orderId, string trackingId, CancellationToken ct = default);
    Task CancelForCustomerAsync(Guid customerId, Guid orderId, CancellationToken ct = default);
    Task<PageDto<SellerOrderResponse>> ListForSellerAsync(Guid sellerId, OrderListQuery query, CancellationToken ct = default);
    Task TransitionForSellerAsync(Guid sellerId, Guid orderId, OrderStatus target, CancellationToken ct = default);
    Task<PageDto<OrderResponse>> ListAllAsync(OrderListQuery query, CancellationToken ct = default);
    Task TransitionForAdminAsync(Guid orderId, OrderStatus target, CancellationToken ct = default);
}

/// <summary>Payment module calls this contract instead of accessing Ordering entities.</summary>
public interface IOrderPaymentService
{
    /// <returns>True only when this call changed the order to Paid.</returns>
    Task<bool> MarkPaidAsync(Guid orderId, string method, string? reference, CancellationToken ct = default);
}
