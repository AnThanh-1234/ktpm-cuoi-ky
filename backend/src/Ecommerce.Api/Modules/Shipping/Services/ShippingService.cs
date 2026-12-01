using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Modules.Shipping.Services;

internal sealed class ShippingService(IShippingProvider provider) : IShippingService
{
    public Task<ShippingQuote> QuoteAsync(ShipmentRequest r, CancellationToken ct = default)
        => provider.QuoteAsync(r, ct);
}
