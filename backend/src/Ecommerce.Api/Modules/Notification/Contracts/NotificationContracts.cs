using System.Text.Json;
using Ecommerce.Api.Common.Paging;

namespace Ecommerce.Api.Modules.Notification.Contracts;

// Chủ module: E.

/// <summary>Bridge: loại tin (abstraction) tách khỏi kênh gửi (implementor).</summary>
public abstract class NotificationMessage
{
    public abstract string Type { get; }
    public abstract string SerializePayload();
    public abstract string Render();
}

public interface INotificationChannel
{
    Task SendAsync(Guid userId, NotificationMessage m, CancellationToken ct);
}

public sealed record NotificationDto(
    Guid Id,
    string Type,
    JsonElement Payload,
    DateTimeOffset CreatedAt,
    bool IsRead);

public sealed record NotificationFeedDto(PageDto<NotificationDto> Items, int UnreadCount);

public interface INotificationService
{
    Task<NotificationFeedDto> ListForUserAsync(
        Guid userId,
        PageOptions query,
        CancellationToken ct = default);

    Task MarkReadAsync(Guid userId, Guid notificationId, CancellationToken ct = default);
}
