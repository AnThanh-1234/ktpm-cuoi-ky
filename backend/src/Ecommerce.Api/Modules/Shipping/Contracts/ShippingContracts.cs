namespace Ecommerce.Api.Modules.Shipping.Contracts;


public sealed record ShipmentRequest(Guid OrderId, string Address, decimal Weight);
public sealed record ShippingQuote(decimal Fee, int EstimatedDays);
public sealed record ShipmentInfo(string TrackingCode, string Carrier);
public sealed record TrackingInfo(string TrackingCode, string Status);

public interface IShippingProvider
{
    Task<ShippingQuote> QuoteAsync(ShipmentRequest r, CancellationToken ct);
    Task<ShipmentInfo> CreateShipmentAsync(ShipmentRequest r, CancellationToken ct);
    Task<TrackingInfo> TrackAsync(string trackingCode, CancellationToken ct);
}

public interface IShippingFeeStrategy
{
    decimal Calculate(ShipmentRequest r);
}

public interface IShippingService
{
    Task<ShippingQuote> QuoteAsync(ShipmentRequest r, CancellationToken ct = default);
}
