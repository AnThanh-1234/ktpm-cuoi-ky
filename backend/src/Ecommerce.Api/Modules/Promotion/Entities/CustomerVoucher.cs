namespace Ecommerce.Api.Modules.Promotion.Entities;

public sealed class CustomerVoucher(Guid customerId, string voucherCode, DateTimeOffset claimedAt)
{
    public Guid CustomerId { get; private set; } = customerId;
    public string VoucherCode { get; private set; } = voucherCode;
    public DateTimeOffset ClaimedAt { get; private set; } = claimedAt;
    public DateTimeOffset? UsedAt { get; private set; }
    public Guid? OrderId { get; private set; }
}
