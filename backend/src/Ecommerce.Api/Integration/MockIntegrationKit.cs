using Ecommerce.Api.Modules.Notification.Channels;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Ecommerce.Api.Modules.Shipping.Providers;
using Ecommerce.Api.Modules.Shipping.Strategies;
using Ecommerce.Api.Common.Persistence;
using Microsoft.Extensions.Configuration;

namespace Ecommerce.Api.Integration;

public sealed class MockIntegrationKit(
    ILoggerFactory loggerFactory,
    AppDbContext db,
    IConfiguration configuration) : IIntegrationKit
{
    public IEnumerable<IPaymentProvider> CreatePaymentProviders() =>
        [new MockPaymentProvider()];

    public IShippingProvider CreateShippingProvider()
    {
        IShippingFeeStrategy strategy =
            (configuration["Shipping:FeeStrategy"] ?? "Fixed").Trim().ToLowerInvariant() switch
        {
            "fixed" => new FixedFeeShippingStrategy(
                configuration.GetValue<decimal?>("Shipping:FixedFee") ?? 30_000m),
            "express" => new ExpressShippingFeeStrategy(
                configuration.GetValue<decimal?>("Shipping:ExpressBaseFee") ?? 50_000m,
                configuration.GetValue<decimal?>("Shipping:ExpressFeePerWeightUnit") ?? 5_000m),
            var value => throw new InvalidOperationException(
                $"Shipping fee strategy '{value}' is not supported. Use 'Fixed' or 'Express'."),
        };
        return new MockCarrierProvider(strategy);
    }

    public INotificationChannel CreateNotificationChannel() =>
        new InAppNotificationChannel(db, loggerFactory.CreateLogger<InAppNotificationChannel>());

    private sealed class MockPaymentProvider : IPaymentProvider
    {
        public string Code => "mock";

        public Task<PaymentResult> CreatePaymentAsync(PaymentRequest r, CancellationToken ct)
        {
            ct.ThrowIfCancellationRequested();
            return Task.FromResult(new PaymentResult(
                true,
                $"mock://payment/{r.OrderId:N}",
                $"MOCK-{r.OrderId:N}"));
        }

        public CallbackResult VerifyCallback(IDictionary<string, string> data)
        {
            if (!data.TryGetValue("orderId", out var orderId)
                || !Guid.TryParse(orderId, out var parsedOrderId))
            {
                return new CallbackResult(false, Guid.Empty, false, null);
            }

            var paid = data.TryGetValue("paid", out var paidValue)
                && bool.TryParse(paidValue, out var isPaid)
                && isPaid;
            data.TryGetValue("reference", out var reference);

            return new CallbackResult(true, parsedOrderId, paid, reference);
        }
    }
}
