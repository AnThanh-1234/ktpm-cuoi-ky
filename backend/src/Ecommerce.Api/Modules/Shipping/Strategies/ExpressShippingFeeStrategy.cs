using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Modules.Shipping.Strategies;

public sealed class ExpressShippingFeeStrategy : IShippingFeeStrategy
{
    private readonly decimal _baseFee;
    private readonly decimal _feePerWeightUnit;

    public ExpressShippingFeeStrategy(decimal baseFee, decimal feePerWeightUnit)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(baseFee);
        ArgumentOutOfRangeException.ThrowIfNegative(feePerWeightUnit);
        _baseFee = baseFee;
        _feePerWeightUnit = feePerWeightUnit;
    }

    public decimal Calculate(ShipmentRequest request)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(request.Weight);
        return _baseFee + request.Weight * _feePerWeightUnit;
    }
}
