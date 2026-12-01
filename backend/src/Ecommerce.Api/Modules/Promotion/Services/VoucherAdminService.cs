using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Ecommerce.Api.Modules.Promotion.Services;

public sealed class VoucherAdminService(AppDbContext db)
{
    public async Task<IReadOnlyList<VoucherDto>> ListAsync(CancellationToken ct)
        => (await db.Set<Voucher>().AsNoTracking().OrderBy(v => v.Code).ToListAsync(ct)).Select(v => v.ToDto()).ToArray();

    public async Task<VoucherDto> GetAsync(string code, CancellationToken ct)
        => (await FindAsync(code, ct)).ToDto();

    public async Task<VoucherDto> CreateAsync(string code, VoucherRequest request, CancellationToken ct)
    {
        code = Normalize(code);
        Validate(request);
        if (await db.Set<Voucher>().AnyAsync(v => v.Code == code, ct)) throw ApiException.Conflict();
        var voucher = new Voucher(code);
        voucher.Update(request);
        db.Add(voucher);
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException e) when (e.InnerException is PostgresException
            { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: "pk_promotion_vouchers" })
        {
            throw ApiException.Conflict();
        }
        return voucher.ToDto();
    }

    public async Task<VoucherDto> UpdateAsync(string code, VoucherRequest request, CancellationToken ct)
    {
        Validate(request);
        var voucher = await FindAsync(code, ct);
        voucher.Update(request);
        await SaveExistingAsync(ct);
        return voucher.ToDto();
    }

    public async Task DeleteAsync(string code, CancellationToken ct)
    {
        var voucher = await FindAsync(code, ct);
        if (await db.Set<CustomerVoucher>().AnyAsync(v => v.VoucherCode == voucher.Code, ct))
            throw ApiException.Conflict();
        db.Remove(voucher);
        try { await SaveExistingAsync(ct); }
        catch (DbUpdateException e) when (e.InnerException is PostgresException
            { SqlState: PostgresErrorCodes.ForeignKeyViolation })
        {
            throw ApiException.Conflict();
        }
    }

    private async Task<Voucher> FindAsync(string code, CancellationToken ct)
    {
        var normalized = Normalize(code);
        return await db.Set<Voucher>().SingleOrDefaultAsync(v => v.Code == normalized, ct)
            ?? throw ApiException.NotFound("voucher");
    }

    private async Task SaveExistingAsync(CancellationToken ct)
    {
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { throw ApiException.Conflict(); }
    }

    private static string Normalize(string code)
    {
        var normalized = code.Trim().ToUpperInvariant();
        if (normalized.Length is < 1 or > 50 || normalized.Any(c => !char.IsAsciiLetterOrDigit(c) && c is not ('-' or '_')))
            throw ApiException.FieldError("code", MessageCodes.InvalidVoucher);
        return normalized;
    }

    private static void Validate(VoucherRequest request)
    {
        var valid = request.Kind switch
        {
            VoucherDiscountKind.None => request.Value == 0m && request.FreeShipping,
            VoucherDiscountKind.Fixed => request.Value > 0m,
            VoucherDiscountKind.Percentage => request.Value is > 0m and <= 100m,
            _ => false
        };
        if (!valid || decimal.Round(request.Value, 2) != request.Value)
            throw ApiException.FieldError("value", MessageCodes.InvalidVoucher);
        if (decimal.Round(request.MinimumSubtotal, 2) != request.MinimumSubtotal)
            throw ApiException.FieldError("minimumSubtotal", MessageCodes.InvalidVoucher);
    }
}
