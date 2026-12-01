using Ecommerce.Api.Modules.Notification.Channels;
using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Ecommerce.Api.Modules.Shipping.Providers;
using Ecommerce.Api.Modules.Shipping.Strategies;
using Ecommerce.Api.Common.Persistence;

namespace Ecommerce.Api.Integration;

public sealed class MockIntegrationKit(ILoggerFactory loggerFactory, AppDbContext db) : IIntegrationKit
{
    public IEnumerable<IPaymentProvider> CreatePaymentProviders() =>
        [new MockPaymentProvider()];

    public IShippingProvider CreateShippingProvider() =>
        new MockCarrierProvider(new FixedFeeShippingStrategy(30_000m));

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
