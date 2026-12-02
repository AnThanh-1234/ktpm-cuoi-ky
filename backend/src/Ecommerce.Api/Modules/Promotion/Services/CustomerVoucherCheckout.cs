using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Promotion.Services;

internal sealed class CustomerVoucherCheckout(AppDbContext db, IPromotionService pricing, TimeProvider clock)
    : ICustomerVoucherCheckout
{
    public async Task<PromotionResult> ReserveAsync(Guid customerId, Guid orderId, string voucherCode,
        decimal subtotal, decimal shippingFee, CancellationToken ct = default)
    {
        RequireTransaction(orderId);
        var code = Normalize(voucherCode);
        var claim = Claim(customerId, code);
        var updated = await claim.Where(v => v.UsedAt == null && (v.OrderId == null || v.OrderId == orderId))
            .ExecuteUpdateAsync(update => update.SetProperty(v => v.OrderId, orderId), ct);
        if (updated == 0) throw InvalidVoucher();

        // The caller must roll back the reservation if pricing or creation of the order fails.
        return await pricing.ApplyAsync(code, subtotal, shippingFee, ct);
    }

    public async Task<bool> ConsumeAsync(Guid customerId, Guid orderId, string voucherCode, CancellationToken ct = default)
    {
        RequireTransaction(orderId);
        var claim = Claim(customerId, Normalize(voucherCode)).Where(v => v.OrderId == orderId);
        var now = clock.GetUtcNow();
        var updated = await claim.Where(v => v.UsedAt == null)
            .ExecuteUpdateAsync(update => update.SetProperty(v => v.UsedAt, now), ct);
        return updated == 1 || await claim.AnyAsync(v => v.UsedAt != null, ct);
    }

    public async Task<bool> ReleaseAsync(Guid customerId, Guid orderId, string voucherCode, CancellationToken ct = default)
    {
        RequireTransaction(orderId);
        var claim = Claim(customerId, Normalize(voucherCode));
        var updated = await claim.Where(v => v.OrderId == orderId && v.UsedAt == null)
            .ExecuteUpdateAsync(update => update.SetProperty(v => v.OrderId, (Guid?)null), ct);
        return updated == 1 || await claim.AnyAsync(v => v.OrderId == null && v.UsedAt == null, ct);
    }

    internal static string Normalize(string code) => code.Trim().ToUpperInvariant();

    internal static ApiException InvalidVoucher() => ApiException.FieldError("voucherCode", MessageCodes.InvalidVoucher);

    private IQueryable<CustomerVoucher> Claim(Guid customerId, string code)
        => db.Set<CustomerVoucher>().Where(v => v.CustomerId == customerId && v.VoucherCode == code);

    private void RequireTransaction(Guid orderId)
    {
        if (orderId == Guid.Empty) throw new ArgumentException("Order ID is required.", nameof(orderId));
        if (db.Database.CurrentTransaction is null)
            throw new InvalidOperationException("Voucher checkout operations require the order transaction.");
    }
}
