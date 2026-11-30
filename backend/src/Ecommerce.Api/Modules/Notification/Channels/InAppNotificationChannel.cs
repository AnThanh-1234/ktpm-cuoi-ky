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
        var content = m.Render();
        db.Set<InAppNotification>().Add(InAppNotification.Create(userId, content));
        await db.SaveChangesAsync(ct);
        logger.LogInformation("Stored in-app notification for {UserId}: {Content}", userId, content);
    }
}
