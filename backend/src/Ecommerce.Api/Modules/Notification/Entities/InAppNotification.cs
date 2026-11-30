namespace Ecommerce.Api.Modules.Notification.Entities;

public sealed class InAppNotification
{
    private InAppNotification() { }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Content { get; private set; } = "";
    public DateTimeOffset CreatedAt { get; private set; }
    public bool IsRead { get; private set; }

    public static InAppNotification Create(Guid userId, string content)
        => new()
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Content = content,
            CreatedAt = DateTimeOffset.UtcNow,
            IsRead = false,
        };
}
