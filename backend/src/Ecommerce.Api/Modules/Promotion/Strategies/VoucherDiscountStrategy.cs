namespace Ecommerce.Api.Modules.Promotion.Strategies;

public enum VoucherDiscountKind { None, Fixed, Percentage }

internal interface IVoucherDiscountStrategy
{
    VoucherDiscountKind Kind { get; }
    decimal Calculate(decimal subtotal, decimal value);
}

internal sealed class FixedVoucherDiscount : IVoucherDiscountStrategy
{
    public VoucherDiscountKind Kind => VoucherDiscountKind.Fixed;
    public decimal Calculate(decimal subtotal, decimal value) => Math.Min(subtotal, value);
}

internal sealed class PercentageVoucherDiscount : IVoucherDiscountStrategy
{
    public VoucherDiscountKind Kind => VoucherDiscountKind.Percentage;
    public decimal Calculate(decimal subtotal, decimal value)
        => decimal.Round(subtotal * (value / 100m), 2, MidpointRounding.ToEven);
}
