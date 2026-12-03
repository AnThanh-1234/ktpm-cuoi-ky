using System.Text.Json;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Notification.Handlers;
using Ecommerce.Api.Modules.Notification.Messages;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Microsoft.Extensions.DependencyInjection;

namespace Ecommerce.Tests.Unit;

public sealed class OrderConfirmedNotificationHandlerTests
{
    [Fact]
    public async Task Order_confirmed_sends_the_distinct_message_to_the_customer()
    {
        var orderId = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var channel = new CapturingNotificationChannel();
        using var services = new ServiceCollection()
            .AddScoped<INotificationChannel>(_ => channel)
            .BuildServiceProvider();
        var handler = new OrderConfirmedNotificationHandler(
            services.GetRequiredService<IServiceScopeFactory>());

        await handler.HandleAsync(new OrderConfirmedEvent(orderId, customerId), default);

        Assert.Equal(customerId, channel.UserId);
        var message = Assert.IsType<OrderConfirmedNotificationMessage>(channel.Message);
        Assert.Equal("order_confirmed", message.Type);
        using var payload = JsonDocument.Parse(message.SerializePayload());
        Assert.Equal(orderId.ToString(), payload.RootElement.GetProperty("orderId").GetString());
    }

    private sealed class CapturingNotificationChannel : INotificationChannel
    {
        public Guid? UserId { get; private set; }
        public NotificationMessage? Message { get; private set; }

        public Task SendAsync(Guid userId, NotificationMessage message, CancellationToken ct)
        {
            ct.ThrowIfCancellationRequested();
            UserId = userId;
            Message = message;
            return Task.CompletedTask;
        }
    }
}
