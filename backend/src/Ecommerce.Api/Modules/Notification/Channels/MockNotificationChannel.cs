using Ecommerce.Api.Modules.Notification.Contracts;

namespace Ecommerce.Api.Modules.Notification.Channels;

public sealed class MockNotificationChannel(ILogger<MockNotificationChannel> logger) : INotificationChannel
{
    public Task SendAsync(Guid userId, NotificationMessage m, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        logger.LogInformation("Mock notification to {UserId}: {Message}", userId, m.Render());
        return Task.CompletedTask;
    }
}
