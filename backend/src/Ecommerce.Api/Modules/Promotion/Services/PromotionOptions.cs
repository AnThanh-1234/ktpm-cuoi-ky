using Ecommerce.Api.Modules.Promotion.Strategies;

namespace Ecommerce.Api.Modules.Promotion.Services;

internal sealed class PromotionOptions
{
    public Dictionary<string, VoucherOptions> Vouchers { get; set; } = new(StringComparer.OrdinalIgnoreCase);
}

internal sealed class VoucherOptions
{
    public VoucherDiscountKind Kind { get; set; }
    public decimal Value { get; set; }
    public decimal MinimumSubtotal { get; set; }
    public DateTimeOffset? ExpiresAt { get; set; }
    public bool FreeShipping { get; set; }
}
