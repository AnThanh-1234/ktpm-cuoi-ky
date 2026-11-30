using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Notification.Entities;

namespace Ecommerce.Api.Modules.Notification.Channels;

public sealed class InAppNotificationChannel(
    AppDbContext db,
    ILogger<InAppNotificationChannel> logger) : INotificationChannel
{
    public async Task SendAsync(Guid userId, NotificationMessage m, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var payload = m.SerializePayload();
        db.Set<InAppNotification>().Add(InAppNotification.Create(userId, m.Type, payload));
        // Phải resolve channel trong scope riêng vì SaveChanges lưu mọi entity đang được theo dõi.
        await db.SaveChangesAsync(ct);
        logger.LogInformation("Stored in-app notification {Type} for {UserId}", m.Type, userId);
    }
}
