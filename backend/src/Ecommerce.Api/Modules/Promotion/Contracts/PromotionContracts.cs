namespace Ecommerce.Api.Modules.Promotion.Contracts;


public interface IPriceComponent
{
    decimal GetPrice();
}

public abstract class PriceDecorator(IPriceComponent inner) : IPriceComponent
{
    protected IPriceComponent Inner => inner;
    public abstract decimal GetPrice();
}

public sealed record PromotionResult
{
    public PromotionResult(decimal subtotal, decimal shippingFee, decimal itemsDiscount, decimal shippingDiscount,
        string? voucherCode)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(subtotal);
        ArgumentOutOfRangeException.ThrowIfNegative(shippingFee);
        ArgumentOutOfRangeException.ThrowIfNegative(itemsDiscount);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(itemsDiscount, subtotal);
        ArgumentOutOfRangeException.ThrowIfNegative(shippingDiscount);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(shippingDiscount, shippingFee);
        OriginalPrice = subtotal + shippingFee;
        ItemsDiscount = itemsDiscount;
        ShippingDiscount = shippingDiscount;
        VoucherCode = voucherCode;
    }

    public decimal ItemsDiscount { get; }
    public decimal ShippingDiscount { get; }
    public string? VoucherCode { get; }
    public decimal OriginalPrice { get; }
    public decimal TotalDiscount => ItemsDiscount + ShippingDiscount;
    public decimal FinalPrice => OriginalPrice - TotalDiscount;
}

public interface IPromotionService
{
    Task<PromotionResult> ApplyAsync(string? voucherCode, decimal subtotal, decimal shippingFee, CancellationToken ct = default);
}

public interface ICustomerVoucherCheckout
{
    Task<PromotionResult> ReserveAsync(Guid customerId, Guid orderId, string voucherCode,
        decimal subtotal, decimal shippingFee, CancellationToken ct = default);
    Task<bool> ConsumeAsync(Guid customerId, Guid orderId, string voucherCode, CancellationToken ct = default);
    Task<bool> ReleaseAsync(Guid customerId, Guid orderId, string voucherCode, CancellationToken ct = default);
}
