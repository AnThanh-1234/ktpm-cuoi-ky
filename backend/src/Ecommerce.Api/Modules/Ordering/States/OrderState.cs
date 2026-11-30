using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Payment.Contracts;

namespace Ecommerce.Api.Modules.Ordering.States;

internal abstract class OrderState(OrderStatus status)
{
    public static OrderState For(OrderStatus status) => status switch
    {
        OrderStatus.Pending => new PendingOrderState(),
        OrderStatus.Paid => new PaidOrderState(),
        OrderStatus.Confirmed => new ConfirmedOrderState(),
        OrderStatus.Shipping => new ShippingOrderState(),
        OrderStatus.Delivered => new DeliveredOrderState(),
        OrderStatus.Cancelled => new CancelledOrderState(),
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, "Unknown order status."),
    };

    public virtual OrderStatus Pay() => Invalid(nameof(Pay));
    public virtual OrderStatus Confirm(string paymentMethod) => Invalid(nameof(Confirm));
    public virtual OrderStatus Ship() => Invalid(nameof(Ship));
    public virtual OrderStatus Deliver() => Invalid(nameof(Deliver));
    public virtual OrderStatus Cancel() => Invalid(nameof(Cancel));

    private OrderStatus Invalid(string action)
        => throw ApiException.BadRequest(MessageCodes.InvalidTransition, status.ToString(), action);
}

internal sealed class PendingOrderState() : OrderState(OrderStatus.Pending)
{
    public override OrderStatus Pay() => OrderStatus.Paid;
    public override OrderStatus Confirm(string paymentMethod)
    {
        if (paymentMethod.Equals(PaymentMethods.CashOnDelivery, StringComparison.OrdinalIgnoreCase))
            return OrderStatus.Confirmed;

        return base.Confirm(paymentMethod);
    }

    public override OrderStatus Cancel() => OrderStatus.Cancelled;
}

internal sealed class PaidOrderState() : OrderState(OrderStatus.Paid)
{
    public override OrderStatus Confirm(string paymentMethod) => OrderStatus.Confirmed;
}

internal sealed class ConfirmedOrderState() : OrderState(OrderStatus.Confirmed)
{
    public override OrderStatus Ship() => OrderStatus.Shipping;
}

internal sealed class ShippingOrderState() : OrderState(OrderStatus.Shipping)
{
    public override OrderStatus Deliver() => OrderStatus.Delivered;
}

internal sealed class DeliveredOrderState() : OrderState(OrderStatus.Delivered) { }
internal sealed class CancelledOrderState() : OrderState(OrderStatus.Cancelled) { }
