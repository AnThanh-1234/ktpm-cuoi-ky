using Ecommerce.Api.Modules.Promotion.Contracts;

namespace Ecommerce.Api.Modules.Promotion.Entities;

public sealed class Voucher(string code)
{
    public string Code { get; private set; } = code;
    public VoucherDiscountKind Kind { get; private set; }
    public decimal Value { get; private set; }
    public decimal MinimumSubtotal { get; private set; }
    public DateTimeOffset? ExpiresAt { get; private set; }
    public bool FreeShipping { get; private set; }
    public bool IsActive { get; private set; }

    public void Update(VoucherRequest request)
    {
        Kind = request.Kind;
        Value = request.Value;
        MinimumSubtotal = request.MinimumSubtotal;
        ExpiresAt = request.ExpiresAt?.ToUniversalTime();
        FreeShipping = request.FreeShipping;
        IsActive = request.IsActive;
    }

    internal VoucherDto ToDto() => new(Code, Kind, Value, MinimumSubtotal, ExpiresAt, FreeShipping, IsActive);
}
