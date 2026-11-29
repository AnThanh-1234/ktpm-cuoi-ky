namespace Ecommerce.Api.Modules.Promotion.Contracts;

// Chủ module: C.

/// <summary>Decorator: voucher, free ship xếp chồng trên giá gốc.</summary>
public interface IPriceComponent
{
    decimal GetPrice();
}

public abstract class PriceDecorator(IPriceComponent inner) : IPriceComponent
{
    protected IPriceComponent Inner => inner;
    public abstract decimal GetPrice();
}

public sealed record PromotionResult(decimal ItemsDiscount, decimal ShippingDiscount, string? VoucherCode);

public interface IPromotionService
{
    /// <summary>Tính giảm giá cho giỏ; code null = không dùng voucher. Voucher sai → ApiException.</summary>
    Task<PromotionResult> ApplyAsync(string? voucherCode, decimal subtotal, decimal shippingFee, CancellationToken ct = default);
}
