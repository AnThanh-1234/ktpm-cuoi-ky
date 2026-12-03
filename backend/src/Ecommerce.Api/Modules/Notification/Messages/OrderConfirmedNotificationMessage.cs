using System.Text.Json;
using Ecommerce.Api.Modules.Notification.Contracts;

namespace Ecommerce.Api.Modules.Notification.Messages;

public sealed class OrderConfirmedNotificationMessage(Guid orderId) : NotificationMessage
{
    public override string Type => "order_confirmed";

    public override string SerializePayload()
        => JsonSerializer.Serialize(new { orderId });

    public override string Render()
        => $"Order {orderId} has been confirmed.";
}
