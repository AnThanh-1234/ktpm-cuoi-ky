using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Modules.Promotion.Services;

public sealed class PromotionPreviewService(ICartService cartService, IPromotionService promotionService,
    IShippingProvider provider, IEnumerable<IShippingService> shippingServices)
{
    public async Task<PromotionPreview> ApplyAsync(Guid customerId, ApplyPromotionRequest request, CancellationToken ct)
    {
        var code = request.VoucherCode?.Trim();
        if (string.IsNullOrEmpty(code)) throw ApiException.FieldError("voucherCode", MessageCodes.InvalidVoucher);
        var address = request.Address?.Trim();
        if (address is null || address.Length < 5) throw ApiException.FieldError("address", MessageCodes.EnterCorrect, "address");
        var cart = await cartService.GetCartAsync(customerId, ct);
        if (cart.Items.Count == 0) throw ApiException.BadRequest(MessageCodes.EmptyCart);
        if (cart.Items.Any(i => !i.IsAvailable)) throw ApiException.BadRequest(MessageCodes.OutOfStock, "product");

        // Use the same quote inputs as CheckoutFacade. The preview does not create an order or a shipment.
        var shipment = new ShipmentRequest(Guid.NewGuid(), address, cart.TotalQuantity);
        var shipping = shippingServices.LastOrDefault();
        var quote = shipping is null ? await provider.QuoteAsync(shipment, ct) : await shipping.QuoteAsync(shipment, ct);
        var promotion = await promotionService.ApplyAsync(code, cart.Subtotal, quote.Fee, ct);
        return new PromotionPreview(cart.Subtotal, quote.Fee, promotion);
    }
}
