using Ecommerce.Api.Modules.Notification.Contracts;

namespace Ecommerce.Api.Modules.Notification.Messages;

public sealed class OrderPlacedNotificationMessage(Guid orderId, decimal total) : NotificationMessage
{
    public override string Render()
        => $"Đơn hàng {orderId} đã được tạo. Tổng tiền: {total:N0} VND.";
}
