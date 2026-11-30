using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Decorators;
using Ecommerce.Api.Modules.Promotion.Entities;
using Ecommerce.Api.Modules.Promotion.Strategies;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Promotion.Services;

internal sealed class PromotionService(
    AppDbContext db, IEnumerable<IVoucherDiscountStrategy> strategies, TimeProvider clock)
    : IPromotionService
{
    public async Task<PromotionResult> ApplyAsync(string? voucherCode, decimal subtotal, decimal shippingFee,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        ArgumentOutOfRangeException.ThrowIfNegative(subtotal);
        ArgumentOutOfRangeException.ThrowIfNegative(shippingFee);
        var code = voucherCode?.Trim().ToUpperInvariant();
        var original = subtotal + shippingFee;
        if (string.IsNullOrEmpty(code)) return new PromotionResult(subtotal, shippingFee, 0m, 0m, null);

        var voucher = code.Length <= 50
            ? await db.Set<Voucher>().AsNoTracking().SingleOrDefaultAsync(v => v.Code == code, ct)
            : null;
        if (voucher is null || !IsValid(voucher, subtotal))
            throw ApiException.FieldError("voucherCode", MessageCodes.InvalidVoucher);

        var strategy = strategies.SingleOrDefault(s => s.Kind == voucher.Kind);
        var discount = Math.Clamp(strategy?.Calculate(subtotal, voucher.Value) ?? 0m, 0m, subtotal);
        IPriceComponent price = new BasePrice(original);
        price = new VoucherDecorator(price, discount);
        var voucherPrice = price.GetPrice();
        if (voucher.FreeShipping) price = new FreeShipDecorator(price, shippingFee);
        return new PromotionResult(subtotal, shippingFee, original - voucherPrice, voucherPrice - price.GetPrice(), code);
    }

    private bool IsValid(Voucher voucher, decimal subtotal)
        => voucher.IsActive && voucher.MinimumSubtotal >= 0m && subtotal >= voucher.MinimumSubtotal
           && (voucher.ExpiresAt is null || voucher.ExpiresAt > clock.GetUtcNow())
           && voucher.Kind switch
           {
               VoucherDiscountKind.None => voucher.Value == 0m && voucher.FreeShipping,
               VoucherDiscountKind.Fixed => voucher.Value > 0m,
               VoucherDiscountKind.Percentage => voucher.Value is > 0m and <= 100m,
               _ => false
           };
}
