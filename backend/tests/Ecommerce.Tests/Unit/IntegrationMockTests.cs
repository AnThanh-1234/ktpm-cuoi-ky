using Ecommerce.Api.Integration;
using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Notification.Entities;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Ecommerce.Api.Modules.Shipping.Providers;
using Ecommerce.Api.Modules.Shipping.Strategies;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace Ecommerce.Tests.Unit;

public class IntegrationMockTests
{
    private static readonly ShipmentRequest Req = new(Guid.NewGuid(), "HCM", 1m);
    private static MockIntegrationKit Kit()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new MockIntegrationKit(NullLoggerFactory.Instance, new AppDbContext(options));
    }

    [Fact]
    public void Fixed_fee_strategy_returns_the_fee()
        => Assert.Equal(25_000m, new FixedFeeShippingStrategy(25_000m).Calculate(Req));

    [Fact]
    public async Task Carrier_quote_uses_the_fee_strategy()
    {
        var quote = await new MockCarrierProvider(new FixedFeeShippingStrategy(25_000m)).QuoteAsync(Req, default);
        Assert.Equal(25_000m, quote.Fee);
    }

    [Fact]
    public async Task Carrier_creates_a_shipment_with_tracking_code()
    {
        var info = await Kit().CreateShippingProvider().CreateShipmentAsync(Req, default);
        Assert.StartsWith("MOCK-", info.TrackingCode);
        Assert.Equal($"MOCK-{Req.OrderId:N}", info.TrackingCode);
    }

    [Fact]
    public async Task Order_placed_event_persists_an_in_app_notification_for_the_customer()
    {
        using var host = TestHost.Create();
        await using var scope = host.Services.CreateAsyncScope();
        var userId = Guid.NewGuid();
        var orderId = Guid.NewGuid();

        await scope.ServiceProvider.GetRequiredService<IEventBus>()
            .PublishAsync(new OrderPlacedEvent(orderId, userId, 42_000m));

        var notification = await scope.ServiceProvider.GetRequiredService<AppDbContext>()
            .Set<InAppNotification>()
            .SingleAsync(n => n.UserId == userId);
        Assert.Contains(orderId.ToString(), notification.Content);
        Assert.Contains("42,000", notification.Content);
        Assert.False(notification.IsRead);
    }

    [Fact]
    public void Mock_payment_callback_parses_order_and_paid_flag()
    {
        var provider = Kit().CreatePaymentProviders().Single();
        var id = Guid.NewGuid();

        var ok = provider.VerifyCallback(new Dictionary<string, string>
            { ["orderId"] = id.ToString(), ["paid"] = "true", ["reference"] = "R1" });
        Assert.True(ok.IsValid);
        Assert.True(ok.Paid);
        Assert.Equal(id, ok.OrderId);
        Assert.Equal("R1", ok.Reference);

        Assert.False(provider.VerifyCallback(new Dictionary<string, string> { ["orderId"] = id.ToString() }).Paid);
        Assert.False(provider.VerifyCallback(new Dictionary<string, string>()).IsValid);
        Assert.False(provider.VerifyCallback(new Dictionary<string, string> { ["orderId"] = "x" }).IsValid);
    }

    [Fact]
    public async Task Kit_is_registered_in_the_app_in_Mock_mode()
    {
        using var host = TestHost.Create();
        await using var scope = host.Services.CreateAsyncScope();
        Assert.IsType<MockIntegrationKit>(scope.ServiceProvider.GetRequiredService<IIntegrationKit>());
        Assert.NotNull(scope.ServiceProvider.GetRequiredService<IShippingProvider>());
        var shipping = scope.ServiceProvider.GetRequiredService<IShippingService>();
        Assert.Equal(30_000m, (await shipping.QuoteAsync(Req)).Fee);
        Assert.NotNull(scope.ServiceProvider.GetRequiredService<INotificationChannel>());
    }

    [Fact]
    public void Non_mock_mode_is_rejected()
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?> { ["AppMode"] = "Production" }).Build();
        Assert.Throws<InvalidOperationException>(() => new ServiceCollection().AddIntegrationKit(config));
    }
}
