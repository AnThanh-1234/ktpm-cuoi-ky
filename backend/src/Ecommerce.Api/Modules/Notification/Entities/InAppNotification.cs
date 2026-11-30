namespace Ecommerce.Api.Modules.Notification.Entities;

public sealed class InAppNotification
{
    private InAppNotification() { }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Type { get; private set; } = "";
    public string Payload { get; private set; } = "";
    public DateTimeOffset CreatedAt { get; private set; }
    public bool IsRead { get; private set; }

    public static InAppNotification Create(Guid userId, string type, string payload)
        => new()
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Type = type,
            Payload = payload,
            CreatedAt = DateTimeOffset.UtcNow,
            IsRead = false,
        };

    public void MarkRead() => IsRead = true;
}
