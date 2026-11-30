using System.Globalization;
using System.Text.Json;
using Ecommerce.Api.Modules.Notification.Contracts;

namespace Ecommerce.Api.Modules.Notification.Messages;

public sealed class OrderPlacedNotificationMessage(Guid orderId, decimal total) : NotificationMessage
{
    public override string Type => "order_placed";

    public override string SerializePayload()
        => JsonSerializer.Serialize(new { orderId, total });

    public override string Render()
        => FormattableString.Invariant($"Order {orderId} was placed. Total: {total:N0} VND.");
}
