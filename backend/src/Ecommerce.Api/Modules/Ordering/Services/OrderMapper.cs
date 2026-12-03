using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Ordering.Entities;

namespace Ecommerce.Api.Modules.Ordering.Services;

internal static class OrderMapper
{
    public static OrderResponse ToResponse(Order order)
        => new(
            order.Id,
            order.CustomerId,
            order.Address,
            order.Status,
            order.PaymentMethod,
            order.PaymentUrl,
            order.Subtotal,
            order.ShippingFee,
            order.ItemsDiscount,
            order.ShippingDiscount,
            order.Total,
            order.CreatedAt,
            order.Items.Select(ToLineResponse).ToArray(),
            order.TrackingId,
            order.PaymentReference,
            order.VoucherCode);

    public static SellerOrderResponse ToSellerResponse(Order order, Guid sellerId)
    {
        var sellerItems = order.Items.Where(i => i.SellerId == sellerId).ToArray();
        return new SellerOrderResponse(
            order.Id,
            order.Address,
            order.Status,
            order.PaymentMethod,
            sellerItems.Sum(i => i.UnitPrice * i.Quantity),
            order.CreatedAt,
            sellerItems.Select(ToLineResponse).ToArray(),
            order.TrackingId);
    }

    private static OrderLineResponse ToLineResponse(OrderLine item)
        => new(
            item.ProductId,
            item.SellerId,
            item.ProductName,
            item.UnitPrice,
            item.Quantity,
            item.UnitPrice * item.Quantity,
            item.VariantId,
            item.VariantLabel);
}
