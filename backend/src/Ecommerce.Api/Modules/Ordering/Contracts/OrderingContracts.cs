using Ecommerce.Api.Common.Events;

namespace Ecommerce.Api.Modules.Ordering.Contracts;

// Chủ module: D.

public enum OrderStatus { Pending, Paid, Confirmed, Shipping, Delivered, Cancelled }

public sealed record OrderPlacedEvent(Guid OrderId, Guid CustomerId, decimal Total) : DomainEvent;
public sealed record OrderConfirmedEvent(Guid OrderId, Guid CustomerId) : DomainEvent;
public sealed record OrderCancelledEvent(Guid OrderId, Guid CustomerId) : DomainEvent;
