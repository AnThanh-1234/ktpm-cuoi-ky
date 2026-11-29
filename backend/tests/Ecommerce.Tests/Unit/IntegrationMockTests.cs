using Ecommerce.Api.Integration;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Ecommerce.Api.Modules.Shipping.Providers;
using Ecommerce.Api.Modules.Shipping.Strategies;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace Ecommerce.Tests.Unit;

public class IntegrationMockTests
{
    private static readonly ShipmentRequest Req = new(Guid.NewGuid(), "HCM", 1m);
    private static MockIntegrationKit Kit() => new(NullLoggerFactory.Instance);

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
        Assert.NotNull(scope.ServiceProvider.GetRequiredService<INotificationChannel>());
    }

    [Fact]
    public void Non_mock_mode_is_rejected()
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?> { ["AppMode"] = "Production" }).Build();
        Assert.Throws<InvalidOperationException>(() => new ServiceCollection().AddIntegrationKit(config));
    }
}
