using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Modules.Shipping.Strategies;

public sealed class FixedFeeShippingStrategy(decimal fee) : IShippingFeeStrategy
{
    public decimal Calculate(ShipmentRequest r) => fee;
}
