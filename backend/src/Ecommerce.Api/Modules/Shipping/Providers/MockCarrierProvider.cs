using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Modules.Shipping.Providers;

public sealed class MockCarrierProvider(IShippingFeeStrategy feeStrategy) : IShippingProvider
{
    public Task<ShippingQuote> QuoteAsync(ShipmentRequest r, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        return Task.FromResult(new ShippingQuote(feeStrategy.Calculate(r), 3));
    }

    public Task<ShipmentInfo> CreateShipmentAsync(ShipmentRequest r, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        return Task.FromResult(new ShipmentInfo($"MOCK-{Guid.NewGuid():N}", "MockCarrier"));
    }

    public Task<TrackingInfo> TrackAsync(string trackingCode, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        return Task.FromResult(new TrackingInfo(trackingCode, "InTransit"));
    }
}
