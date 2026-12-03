using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Ordering.States;
using Ecommerce.Api.Modules.Payment.Contracts;

namespace Ecommerce.Api.Modules.Ordering.Entities;

public sealed class Order : AggregateRoot
{
    private readonly List<OrderLine> _items = [];

    private Order() { }

    public Guid Id { get; private set; }
    public Guid CustomerId { get; private set; }
    public Guid? IdempotencyKey { get; private set; }
    public string Address { get; private set; } = "";
    public OrderStatus Status { get; private set; }
    public string? VoucherCode { get; private set; }
    public string PaymentMethod { get; private set; } = "";
    public string? PaymentUrl { get; private set; }
    public string? PaymentReference { get; private set; }
    public string? TrackingId { get; private set; }
    public decimal Subtotal { get; private set; }
    public decimal ShippingFee { get; private set; }
    public decimal ItemsDiscount { get; private set; }
    public decimal ShippingDiscount { get; private set; }
    public decimal Total { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }
    public int Version { get; private set; }
    public IReadOnlyCollection<OrderLine> Items => _items;

    public static Order Create(
        Guid orderId,
        Guid customerId,
        string address,
        string paymentMethod,
        decimal subtotal,
        decimal shippingFee,
        decimal itemsDiscount,
        decimal shippingDiscount,
        IReadOnlyCollection<OrderLine> items,
        Guid? idempotencyKey = null,
        string? voucherCode = null)
    {
        var order = new Order
        {
            Id = orderId,
            CustomerId = customerId,
            IdempotencyKey = idempotencyKey,
            VoucherCode = voucherCode,
            Address = address.Trim(),
            PaymentMethod = paymentMethod,
            Status = OrderStatus.Pending,
            Subtotal = subtotal,
            ShippingFee = shippingFee,
            ItemsDiscount = itemsDiscount,
            ShippingDiscount = shippingDiscount,
            Total = subtotal + shippingFee - itemsDiscount - shippingDiscount,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow,
        };
        order._items.AddRange(items);
        return order;
    }

    public void MarkPlaced()
        => Raise(new OrderPlacedEvent(Id, CustomerId, Total));

    public void SetPayment(PaymentResult result)
    {
        PaymentUrl = result.PayUrl;
        PaymentReference = result.Reference;
        UpdatedAt = DateTimeOffset.UtcNow;
        Version++;
    }

    public void Pay(string? reference)
    {
        Status = State.Pay();
        PaymentReference = reference;
        UpdatedAt = DateTimeOffset.UtcNow;
        Version++;
        Raise(new PaymentSucceededEvent(Id, PaymentMethod));
    }

    public void SettleWithoutPayment()
    {
        Status = State.Pay();
        PaymentReference = "NO_PAYMENT_REQUIRED";
        UpdatedAt = DateTimeOffset.UtcNow;
        Version++;
    }

    public void SetTrackingId(string trackingId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(trackingId);
        trackingId = trackingId.Trim();
        if (TrackingId is not null)
        {
            if (!string.Equals(TrackingId, trackingId, StringComparison.Ordinal))
                throw new InvalidOperationException($"Order {Id} already has a different tracking ID.");
            return;
        }

        TrackingId = trackingId;
        UpdatedAt = DateTimeOffset.UtcNow;
        Version++;
    }

    public void Confirm()
    {
        Status = State.Confirm(PaymentMethod);
        UpdatedAt = DateTimeOffset.UtcNow;
        Version++;
        Raise(new OrderConfirmedEvent(Id, CustomerId));
    }

    public void Ship()
    {
        Status = State.Ship();
        UpdatedAt = DateTimeOffset.UtcNow;
        Version++;
    }

    public void Deliver()
    {
        Status = State.Deliver();
        UpdatedAt = DateTimeOffset.UtcNow;
        Version++;
    }

    public void Cancel()
    {
        Status = State.Cancel();
        UpdatedAt = DateTimeOffset.UtcNow;
        Version++;
        Raise(new OrderCancelledEvent(Id, CustomerId));
    }

    private OrderState State => OrderState.For(Status);
}

public sealed class OrderLine
{
    private OrderLine() { }

    public Guid Id { get; private set; }
    public Guid OrderId { get; private set; }
    public Guid ProductId { get; private set; }
    public Guid? VariantId { get; private set; }
    public string? VariantLabel { get; private set; }
    public Guid SellerId { get; private set; }
    public string ProductName { get; private set; } = "";
    public decimal UnitPrice { get; private set; }
    public int Quantity { get; private set; }

    public static OrderLine Create(
        Guid productId,
        Guid sellerId,
        string name,
        decimal unitPrice,
        int quantity,
        Guid? variantId = null,
        string? variantLabel = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentOutOfRangeException.ThrowIfNegative(unitPrice);
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(quantity);

        return new OrderLine
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            VariantId = variantId,
            VariantLabel = string.IsNullOrWhiteSpace(variantLabel) ? null : variantLabel.Trim(),
            SellerId = sellerId,
            ProductName = name,
            UnitPrice = unitPrice,
            Quantity = quantity,
        };
    }
}
