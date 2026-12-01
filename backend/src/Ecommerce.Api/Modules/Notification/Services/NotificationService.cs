using System.Text.Json;
using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Notification.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Notification.Services;

internal sealed class NotificationService(AppDbContext db) : INotificationService
{
    public async Task<NotificationFeedDto> ListForUserAsync(
        Guid userId,
        PageOptions query,
        CancellationToken ct = default)
    {
        var notifications = db.Set<InAppNotification>().AsNoTracking()
            .Where(n => n.UserId == userId);
        var unreadCount = await notifications.CountAsync(n => !n.IsRead, ct);
        var page = await notifications
            .OrderByDescending(n => n.CreatedAt)
            .ThenByDescending(n => n.Id)
            .ToPageAsync(query, ct);

        var items = page.Data.Select(ToDto).ToArray();
        return new NotificationFeedDto(
            new PageDto<NotificationDto>(items, query, page.TotalItem),
            unreadCount);
    }

    public async Task MarkReadAsync(Guid userId, Guid notificationId, CancellationToken ct = default)
    {
        var notification = await db.Set<InAppNotification>()
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId, ct)
            ?? throw ApiException.NotFound("notification");

        if (notification.IsRead) return;
        notification.MarkRead();
        await db.SaveChangesAsync(ct);
    }

    private static NotificationDto ToDto(InAppNotification notification)
    {
        using var payload = JsonDocument.Parse(notification.Payload);
        return new NotificationDto(
            notification.Id,
            notification.Type,
            payload.RootElement.Clone(),
            notification.CreatedAt,
            notification.IsRead);
    }
}
