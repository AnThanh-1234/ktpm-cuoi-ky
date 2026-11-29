namespace Ecommerce.Api.Modules.Notification.Contracts;

// Chủ module: E.

/// <summary>Bridge: loại tin (abstraction) tách khỏi kênh gửi (implementor).</summary>
public abstract class NotificationMessage
{
    public abstract string Render();
}

public interface INotificationChannel
{
    Task SendAsync(NotificationMessage m, CancellationToken ct);
}
