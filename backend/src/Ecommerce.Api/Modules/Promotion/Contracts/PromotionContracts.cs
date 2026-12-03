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

/// <summary>Biểu diễn riêng số tiền giảm trên hàng và phí vận chuyển. PromotionService chịu trách nhiệm áp dụng giới hạn cho từng khoản.</summary>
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
    /// <summary>Tính giảm giá cho giỏ; code null = không dùng voucher. Voucher sai → ApiException.</summary>
    Task<PromotionResult> ApplyAsync(string? voucherCode, decimal subtotal, decimal shippingFee, CancellationToken ct = default);
}

/// <summary>Order lifecycle operations enlist in the caller's AppDbContext transaction.</summary>
public interface ICustomerVoucherCheckout
{
    Task<PromotionResult> ReserveAsync(Guid customerId, Guid orderId, string voucherCode,
        decimal subtotal, decimal shippingFee, CancellationToken ct = default);
    Task<bool> ConsumeAsync(Guid customerId, Guid orderId, string voucherCode, CancellationToken ct = default);
    Task<bool> ReleaseAsync(Guid customerId, Guid orderId, string voucherCode, CancellationToken ct = default);
}
