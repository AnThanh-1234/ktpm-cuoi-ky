using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Notification.Messages;
using Ecommerce.Api.Modules.Ordering.Contracts;

namespace Ecommerce.Api.Modules.Notification.Handlers;

public sealed class OrderPlacedNotificationHandler(IServiceScopeFactory scopes)
    : IEventHandler<OrderPlacedEvent>
{
    public async Task HandleAsync(OrderPlacedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var channel = scope.ServiceProvider.GetRequiredService<INotificationChannel>();
        await channel.SendAsync(
            e.CustomerId,
            new OrderPlacedNotificationMessage(e.OrderId, e.Total),
            ct);
    }
}
