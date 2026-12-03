using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Promotion.Services;

public sealed class CustomerVoucherService(AppDbContext db, TimeProvider clock)
{
    internal async Task EnsureAvailableClaimAsync(Guid customerId, string code, CancellationToken ct)
    {
        code = CustomerVoucherCheckout.Normalize(code);
        if (!await db.Set<CustomerVoucher>().AsNoTracking().AnyAsync(v =>
            v.CustomerId == customerId && v.VoucherCode == code &&
            v.UsedAt == null && v.OrderId == null, ct))
            throw CustomerVoucherCheckout.InvalidVoucher();
    }

    public async Task<IReadOnlyList<CustomerVoucherDto>> ListAsync(Guid customerId, bool saved, CancellationToken ct)
    {
        var now = clock.GetUtcNow();
        var claims = db.Set<CustomerVoucher>().AsNoTracking().Where(c => c.CustomerId == customerId);
        var rows = await (from voucher in db.Set<Voucher>().AsNoTracking()
                          join claim in claims on voucher.Code equals claim.VoucherCode into matches
                          from claim in matches.DefaultIfEmpty()
                          where saved ? claim != null :
                              voucher.IsActive && (voucher.ExpiresAt == null || voucher.ExpiresAt > now)
                          orderby voucher.Code
                          select new { Voucher = voucher, Claim = claim }).ToListAsync(ct);
        return rows.Select(row => ToDto(row.Voucher, row.Claim, now)).ToArray();
    }

    public async Task<CustomerVoucherDto> ClaimAsync(Guid customerId, string code, CancellationToken ct)
    {
        code = code.Trim().ToUpperInvariant();
        var vouchers = db.Set<Voucher>();
        var voucher = await vouchers.AsNoTracking().SingleOrDefaultAsync(v => v.Code == code, ct)
            ?? throw ApiException.NotFound("voucher");
        var now = clock.GetUtcNow();
        var claims = db.Set<CustomerVoucher>();
        var existing = await claims.AsNoTracking()
            .SingleOrDefaultAsync(c => c.CustomerId == customerId && c.VoucherCode == code, ct);
        if (existing is not null) return ToDto(voucher, existing, now);
        if (!voucher.IsActive || voucher.ExpiresAt <= now)
            throw ApiException.BadRequest(MessageCodes.InvalidVoucher);

        var claim = new CustomerVoucher(customerId, code, now);
        if (db.Database.IsNpgsql())
        {
            // Lock the eligible voucher until the insert completes, including against Admin edits.
            await db.Database.ExecuteSqlInterpolatedAsync($"""
                insert into promotion_customer_vouchers (customer_id, voucher_code, claimed_at)
                select {customerId}, code, {now} from promotion_vouchers
                where code = {code} and is_active and (expires_at is null or expires_at > {now})
                for share
                on conflict (customer_id, voucher_code) do nothing
                """, ct);
            claim = await claims.AsNoTracking()
                .SingleOrDefaultAsync(c => c.CustomerId == customerId && c.VoucherCode == code, ct)
                ?? throw ApiException.BadRequest(MessageCodes.InvalidVoucher);
            voucher = await vouchers.AsNoTracking().SingleAsync(v => v.Code == code, ct);
        }
        else
        {
            claims.Add(claim);
            await db.SaveChangesAsync(ct);
        }
        return ToDto(voucher, claim, now);
    }

    private static CustomerVoucherDto ToDto(Voucher voucher, CustomerVoucher? claim, DateTimeOffset now)
        => new(voucher.ToDto(), claim?.ClaimedAt, claim?.UsedAt,
            claim?.UsedAt is not null ? "used" :
            claim?.OrderId is not null ? "reserved" :
            voucher.ExpiresAt <= now ? "expired" :
            !voucher.IsActive ? "disabled" :
            claim is null ? "available" : "saved");
}
