namespace Ecommerce.Api.Modules.Ordering.Contracts;

/// <summary>
/// Cho module khác (vd Review) hỏi "khách này đã mua sản phẩm này chưa" mà không đọc bảng của Ordering.
/// <paramref name="deliveredOnly"/> = true: chỉ tính đơn đã giao; false: tính cả đơn đã thanh toán trở đi (Paid, Confirmed, Shipping, Delivered) (dùng khi demo).
/// </summary>
public interface IPurchaseVerifier
{
    Task<bool> HasPurchasedAsync(Guid customerId, Guid productId, bool deliveredOnly, CancellationToken ct = default);
}
