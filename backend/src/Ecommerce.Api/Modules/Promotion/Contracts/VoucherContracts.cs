using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Modules.Promotion.Contracts;

public enum VoucherDiscountKind { None, Fixed, Percentage }

public class VoucherRequest
{
    public VoucherDiscountKind Kind { get; init; }
    [Range(typeof(decimal), "0", "1000000000000000")]
    public decimal Value { get; init; }
    [Range(typeof(decimal), "0", "1000000000000000")]
    public decimal MinimumSubtotal { get; init; }
    public DateTimeOffset? ExpiresAt { get; init; }
    public bool FreeShipping { get; init; }
    public bool IsActive { get; init; } = true;
}

public sealed class CreateVoucherRequest : VoucherRequest
{
    [Required, StringLength(50)] public string? Code { get; init; }
}

public sealed record VoucherDto(string Code, VoucherDiscountKind Kind, decimal Value,
    decimal MinimumSubtotal, DateTimeOffset? ExpiresAt, bool FreeShipping, bool IsActive);

public sealed class ApplyPromotionRequest
{
    [Required, StringLength(50)] public string? VoucherCode { get; init; }
    [Required, StringLength(500, MinimumLength = 5)] public string? Address { get; init; }
}

public sealed record PromotionPreview(decimal Subtotal, decimal ShippingFee, PromotionResult Promotion);

public sealed record CustomerVoucherDto(VoucherDto Voucher, DateTimeOffset? ClaimedAt,
    DateTimeOffset? UsedAt, string Status);

public sealed class ClaimVoucherRequest
{
    [Required, StringLength(50)] public string Code { get; init; } = "";
}
