using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Ordering.Entities;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Ordering.Services;

/// <summary>Facade keeps the controller thin and coordinates the checkout use case.</summary>
public sealed class CheckoutFacade(
    ICartService cartService,
    ICatalogService catalogService,
    IInventoryService inventoryService,
    IShippingService shippingService,
    IPromotionService promotionService,
    IPaymentService paymentService,
    AppDbContext db,
    ILogger<CheckoutFacade> logger) : ICheckoutService
{
    public async Task<CheckoutResponse> CheckoutAsync(
        Guid customerId,
        CheckoutRequest request,
        string? idempotencyKey = null,
        CancellationToken ct = default)
    {
        Guid? parsedIdempotencyKey = null;
        if (!string.IsNullOrWhiteSpace(idempotencyKey))
        {
            if (!Guid.TryParse(idempotencyKey, out var key))
                throw ApiException.FieldError("idempotencyKey", MessageCodes.EnterCorrect, "idempotencyKey");

            parsedIdempotencyKey = key;
            var existingOrder = await FindByIdempotencyKeyAsync(customerId, key, ct);
            if (existingOrder is not null)
            {
                if (existingOrder.Status == OrderStatus.Cancelled)
                    throw ApiException.Conflict();

                return new CheckoutResponse(
                    OrderMapper.ToResponse(existingOrder),
                    existingOrder.PaymentUrl,
                    existingOrder.PaymentReference);
            }
        }

        var method = request.PaymentMethod.Trim().ToLowerInvariant();
        if (method is not (PaymentMethods.CashOnDelivery or PaymentMethods.Momo))
            throw ApiException.FieldError("paymentMethod", MessageCodes.EnterCorrect, "paymentMethod");

        var cart = await cartService.GetCartAsync(customerId, ct);
        if (cart.Items.Count == 0)
            throw ApiException.BadRequest(MessageCodes.EmptyCart);

        var products = await catalogService.GetProductsAsync(cart.Items.Select(i => i.ProductId), ct);
        var productById = products.ToDictionary(p => p.Id);
        var lines = cart.Items.Select(item => ResolveOrderLine(item, productById)).ToArray();

        var subtotal = lines.Sum(line => line.UnitPrice * line.Quantity);
        var orderId = Guid.NewGuid();
        var shipment = new ShipmentRequest(orderId, request.Address.Trim(), lines.Sum(line => line.Quantity));
        var quote = await shippingService.QuoteAsync(shipment, ct);
        var promotion = await promotionService.ApplyAsync(
            request.VoucherCode?.Trim(), subtotal, quote.Fee, ct);

        if (quote.Fee < 0
            || promotion.ItemsDiscount < 0
            || promotion.ItemsDiscount > subtotal
            || promotion.ShippingDiscount < 0
            || promotion.ShippingDiscount > quote.Fee)
            throw new InvalidOperationException("Shipping or promotion returned an invalid amount.");

        var order = Order.Create(
            orderId,
            customerId,
            request.Address,
            method,
            subtotal,
            quote.Fee,
            promotion.ItemsDiscount,
            promotion.ShippingDiscount,
            lines,
            parsedIdempotencyKey);

        var stockLines = lines
            .GroupBy(i => (i.ProductId, i.VariantId))
            .Select(group => new StockLine(group.Key.ProductId, group.Sum(i => i.Quantity), group.Key.VariantId))
            .ToArray();
        if (!await inventoryService.TryReserveAsync(stockLines, ct))
            throw ApiException.BadRequest(MessageCodes.OutOfStock, "product");

        db.Set<Order>().Add(order);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (Exception saveError)
        {
            await ReleaseReservationOrThrow(stockLines, saveError, CancellationToken.None);
            if (parsedIdempotencyKey is Guid key)
            {
                var existingOrder = await FindByIdempotencyKeyAsync(customerId, key, CancellationToken.None);
                if (existingOrder is not null)
                {
                    if (existingOrder.Status == OrderStatus.Cancelled)
                        throw ApiException.Conflict();

                    return new CheckoutResponse(
                        OrderMapper.ToResponse(existingOrder),
                        existingOrder.PaymentUrl,
                        existingOrder.PaymentReference);
                }
            }

            throw;
        }

        PaymentResult payment;
        try
        {
            if (order.Total == 0m)
            {
                const string noPaymentRequired = "NO_PAYMENT_REQUIRED";
                order.SettleWithoutPayment();
                payment = new PaymentResult(true, null, noPaymentRequired);
            }
            else
            {
                payment = await paymentService.CreatePaymentAsync(
                    new PaymentRequest(order.Id, order.Total, method), ct);
                if (!payment.Success)
                    throw ApiException.BadRequest(MessageCodes.InvalidPaymentCallback);

                order.SetPayment(payment);
            }

            await db.SaveChangesAsync(ct);
        }
        catch (Exception paymentError)
        {
            try
            {
                await db.Entry(order).ReloadAsync(CancellationToken.None);
                order.Cancel();
                await db.SaveChangesAsync(CancellationToken.None);
                await inventoryService.ReleaseAsync(stockLines, CancellationToken.None);
            }
            catch (Exception compensationError)
            {
                logger.LogError(compensationError, "Checkout compensation failed for order {OrderId}", order.Id);
                throw new AggregateException(
                    $"Payment setup failed and checkout compensation failed for order {order.Id}.",
                    paymentError,
                    compensationError);
            }

            throw;
        }

        order.MarkPlaced();
        await db.SaveChangesAsync(ct);

        await ClearCartBestEffortAsync(customerId, order.Id);

        return new CheckoutResponse(OrderMapper.ToResponse(order), payment.PayUrl, payment.Reference);
    }

    private Task<Order?> FindByIdempotencyKeyAsync(Guid customerId, Guid key, CancellationToken ct)
        => db.Set<Order>()
            .AsNoTracking()
            .Include(order => order.Items)
            .FirstOrDefaultAsync(
                order => order.CustomerId == customerId && order.IdempotencyKey == key,
                ct);

    private async Task ClearCartBestEffortAsync(Guid customerId, Guid orderId)
    {
        try
        {
            await cartService.ClearAsync(customerId, CancellationToken.None);
        }
        catch (Exception clearError)
        {
            logger.LogError(
                clearError,
                "Order {OrderId} exists, but the cart could not be cleared for customer {CustomerId}.",
                orderId,
                customerId);
        }
    }

    private static OrderLine ResolveOrderLine(CartItemDto item, Dictionary<Guid, ProductDto> productById)
    {
        if (!productById.TryGetValue(item.ProductId, out var product) || product.IsHidden)
            throw ApiException.NotFound("product");
        if (item.Quantity < 1)
            throw ApiException.BadRequest(MessageCodes.BadBody);

        var variants = product.Variants ?? [];
        if (variants.Count > 0)
        {
            if (item.VariantId is not { } requestedVariantId || requestedVariantId == Guid.Empty)
                throw ApiException.FieldError("variantId", MessageCodes.Required, "variant");

            var variant = variants.FirstOrDefault(v => v.Id == requestedVariantId)
                ?? throw ApiException.NotFound("variant");

            return OrderLine.Create(
                product.Id,
                product.SellerId,
                product.Name,
                variant.Price,
                item.Quantity,
                variant.Id,
                variant.FormatLabel());
        }

        if (item.VariantId is { } unexpectedVariantId && unexpectedVariantId != Guid.Empty)
            throw ApiException.NotFound("variant");

        return OrderLine.Create(product.Id, product.SellerId, product.Name, product.Price, item.Quantity);
    }

    private async Task ReleaseReservationOrThrow(
        IReadOnlyList<StockLine> stockLines,
        Exception saveError,
        CancellationToken ct)
    {
        try
        {
            await inventoryService.ReleaseAsync(stockLines, ct);
        }
        catch (Exception releaseError)
        {
            logger.LogError(releaseError, "Could not release stock after order persistence failed.");
            throw new AggregateException("Order persistence and stock compensation both failed.", saveError, releaseError);
        }
    }
}
