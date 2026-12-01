using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Modules.Shipping.Handlers;

public sealed class OrderConfirmedShipmentHandler(
    IServiceScopeFactory scopes,
    ILogger<OrderConfirmedShipmentHandler> logger) : IEventHandler<OrderConfirmedEvent>
{
    public async Task HandleAsync(OrderConfirmedEvent e, CancellationToken ct)
    {
        await using var scope = scopes.CreateAsyncScope();
        var orders = scope.ServiceProvider.GetRequiredService<IOrderService>();
        var provider = scope.ServiceProvider.GetRequiredService<IShippingProvider>();
        var order = await orders.GetForCustomerAsync(e.CustomerId, e.OrderId, ct);
        var request = new ShipmentRequest(
            order.Id,
            order.Address,
            order.Items.Sum(item => item.Quantity));
        var shipment = await provider.CreateShipmentAsync(request, ct);
        await orders.SetTrackingIdAsync(order.Id, shipment.TrackingCode, ct);

        logger.LogInformation(
            "Created mock shipment {TrackingCode} for confirmed order {OrderId}.",
            shipment.TrackingCode,
            order.Id);
    }
}
