using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Ecommerce.Api.Modules.Shipping.Handlers;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace Ecommerce.Tests.Unit;

public sealed class OrderConfirmedShipmentHandlerTests
{
    [Fact]
    public async Task Order_confirmed_creates_shipment_from_committed_order_details()
    {
        var orderId = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var order = new OrderResponse(
            orderId,
            customerId,
            "123 Main Street",
            OrderStatus.Confirmed,
            "cod",
            null,
            100m,
            30m,
            0m,
            0m,
            130m,
            DateTimeOffset.UtcNow,
            [
                new OrderLineResponse(Guid.NewGuid(), Guid.NewGuid(), "Item A", 20m, 2, 40m),
                new OrderLineResponse(Guid.NewGuid(), Guid.NewGuid(), "Item B", 30m, 2, 60m),
            ]);
        var provider = new CapturingShippingProvider();
        var orderService = new OrderServiceStub(order);
        using var services = new ServiceCollection()
            .AddScoped<IOrderService>(_ => orderService)
            .AddScoped<IShippingProvider>(_ => provider)
            .BuildServiceProvider();
        var handler = new OrderConfirmedShipmentHandler(
            services.GetRequiredService<IServiceScopeFactory>(),
            NullLogger<OrderConfirmedShipmentHandler>.Instance);

        await handler.HandleAsync(new OrderConfirmedEvent(orderId, customerId), default);

        Assert.Equal(new ShipmentRequest(orderId, order.Address, 4m), provider.Request);
        Assert.Equal($"MOCK-{orderId:N}", Assert.Single(orderService.TrackingIds));
    }

    private sealed class CapturingShippingProvider : IShippingProvider
    {
        public ShipmentRequest? Request { get; private set; }

        public Task<ShippingQuote> QuoteAsync(ShipmentRequest r, CancellationToken ct)
            => throw new NotSupportedException();

        public Task<ShipmentInfo> CreateShipmentAsync(ShipmentRequest r, CancellationToken ct)
        {
            Request = r;
            return Task.FromResult(new ShipmentInfo($"MOCK-{r.OrderId:N}", "MockCarrier"));
        }

        public Task<TrackingInfo> TrackAsync(string trackingCode, CancellationToken ct)
            => throw new NotSupportedException();
    }

    private sealed class OrderServiceStub(OrderResponse order) : IOrderService
    {
        public List<string> TrackingIds { get; } = [];

        public Task<OrderResponse> GetForCustomerAsync(Guid customerId, Guid orderId, CancellationToken ct = default)
            => throw new NotSupportedException("The shipment handler uses the internal order lookup.");

        public Task<OrderResponse> GetByIdAsync(Guid orderId, CancellationToken ct = default)
            => orderId == order.Id
                ? Task.FromResult(order)
                : throw new InvalidOperationException("Unexpected order lookup.");

        public Task SetTrackingIdAsync(Guid orderId, string trackingId, CancellationToken ct = default)
        {
            TrackingIds.Add(trackingId);
            return Task.CompletedTask;
        }

        public Task<PageDto<OrderResponse>> ListForCustomerAsync(
            Guid customerId, OrderListQuery query, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task CancelForCustomerAsync(Guid customerId, Guid orderId, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task<PageDto<SellerOrderResponse>> ListForSellerAsync(
            Guid sellerId, OrderListQuery query, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task TransitionForSellerAsync(
            Guid sellerId, Guid orderId, OrderStatus target, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task<PageDto<OrderResponse>> ListAllAsync(
            OrderListQuery query, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task TransitionForAdminAsync(Guid orderId, OrderStatus target, CancellationToken ct = default)
            => throw new NotSupportedException();
    }
}
