using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Notification.Messages;
using Ecommerce.Api.Modules.Ordering.Contracts;

namespace Ecommerce.Api.Modules.Notification.Handlers;

public sealed class OrderConfirmedNotificationHandler(IServiceScopeFactory scopes)
    : IEventHandler<OrderConfirmedEvent>
{
    public async Task HandleAsync(OrderConfirmedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var channel = scope.ServiceProvider.GetRequiredService<INotificationChannel>();
        await channel.SendAsync(
            e.CustomerId,
            new OrderConfirmedNotificationMessage(e.OrderId),
            ct);
    }
}
