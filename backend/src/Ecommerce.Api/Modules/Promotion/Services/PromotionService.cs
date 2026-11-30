using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Decorators;
using Ecommerce.Api.Modules.Promotion.Strategies;
using Microsoft.Extensions.Options;

namespace Ecommerce.Api.Modules.Promotion.Services;

internal sealed class PromotionService(
    IOptions<PromotionOptions> options, IEnumerable<IVoucherDiscountStrategy> strategies, TimeProvider clock)
    : IPromotionService
{
    public Task<PromotionResult> ApplyAsync(string? voucherCode, decimal subtotal, decimal shippingFee,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        ArgumentOutOfRangeException.ThrowIfNegative(subtotal);
        ArgumentOutOfRangeException.ThrowIfNegative(shippingFee);
        var code = voucherCode?.Trim();
        var original = subtotal + shippingFee;
        if (string.IsNullOrEmpty(code)) return Task.FromResult(new PromotionResult(0, 0, null) { OriginalPrice = original });

        if (code.Length > 50 || !options.Value.Vouchers.TryGetValue(code, out var voucher)
            || !IsValid(voucher, subtotal))
            throw ApiException.FieldError("voucherCode", MessageCodes.InvalidVoucher);

        var strategy = strategies.SingleOrDefault(s => s.Kind == voucher.Kind);
        var discount = Math.Clamp(strategy?.Calculate(subtotal, voucher.Value) ?? 0m, 0m, subtotal);
        IPriceComponent price = new BasePrice(original);
        price = new VoucherDecorator(price, discount);
        var voucherPrice = price.GetPrice();
        if (voucher.FreeShipping) price = new FreeShipDecorator(price, shippingFee);
        var result = new PromotionResult(original - voucherPrice, voucherPrice - price.GetPrice(), code)
        {
            OriginalPrice = original
        };
        return Task.FromResult(result);
    }

    private bool IsValid(VoucherOptions voucher, decimal subtotal)
        => voucher.MinimumSubtotal >= 0m && subtotal >= voucher.MinimumSubtotal
           && (voucher.ExpiresAt is null || voucher.ExpiresAt > clock.GetUtcNow())
           && voucher.Kind switch
           {
               VoucherDiscountKind.None => voucher.Value == 0m && voucher.FreeShipping,
               VoucherDiscountKind.Fixed => voucher.Value > 0m,
               VoucherDiscountKind.Percentage => voucher.Value is > 0m and <= 100m,
               _ => false
           };
}
