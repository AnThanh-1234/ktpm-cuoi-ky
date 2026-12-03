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
    ICustomerVoucherCheckout customerVoucherCheckout,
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
                return await ResumeCheckoutAsync(existingOrder, ct);
        }

        var method = request.PaymentMethod.Trim().ToLowerInvariant();
        if (method is not (PaymentMethods.CashOnDelivery or PaymentMethods.Momo))
            throw ApiException.FieldError("paymentMethod", MessageCodes.EnterCorrect, "paymentMethod");

        var cart = await cartService.GetCartAsync(customerId, ct);
        if (cart.Items.Count == 0)
        {
            if (parsedIdempotencyKey is Guid key &&
                await FindByIdempotencyKeyAsync(customerId, key, ct) is { } completedOrder)
                return await ResumeCheckoutAsync(completedOrder, ct);
            throw ApiException.BadRequest(MessageCodes.EmptyCart);
        }

        var products = await catalogService.GetProductsAsync(cart.Items.Select(i => i.ProductId), ct);
        var productById = products.ToDictionary(p => p.Id);
        var lines = cart.Items.Select(item => ResolveOrderLine(item, productById)).ToArray();

        var subtotal = lines.Sum(line => line.UnitPrice * line.Quantity);
        var orderId = Guid.NewGuid();
        var shipment = new ShipmentRequest(orderId, request.Address.Trim(), lines.Sum(line => line.Quantity));
        var quote = await shippingService.QuoteAsync(shipment, ct);
        var voucherCode = string.IsNullOrWhiteSpace(request.VoucherCode)
            ? null
            : request.VoucherCode.Trim();
        PromotionResult? promotion = voucherCode is null
            ? await promotionService.ApplyAsync(null, subtotal, quote.Fee, ct)
            : null;

        var stockLines = lines
            .GroupBy(i => (i.ProductId, i.VariantId))
            .Select(group => new StockLine(group.Key.ProductId, group.Sum(i => i.Quantity), group.Key.VariantId))
            .ToArray();
        if (voucherCode is null && !await inventoryService.TryReserveAsync(stockLines, ct))
            throw ApiException.BadRequest(MessageCodes.OutOfStock, "product");

        Order order;
        Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction? orderTransaction = null;
        try
        {
            if (voucherCode is not null)
                orderTransaction = await db.Database.BeginTransactionAsync(ct);

            if (voucherCode is not null)
            {
                promotion = await customerVoucherCheckout.ReserveAsync(
                    customerId, orderId, voucherCode, subtotal, quote.Fee, ct);
                if (!await inventoryService.TryReserveAsync(stockLines, ct))
                    throw ApiException.BadRequest(MessageCodes.OutOfStock, "product");
            }
            var appliedPromotion = promotion
                ?? throw new InvalidOperationException("Promotion did not return a result.");
            ValidatePromotion(appliedPromotion, subtotal, quote.Fee);

            order = Order.Create(
                orderId,
                customerId,
                request.Address,
                method,
                subtotal,
                quote.Fee,
                appliedPromotion.ItemsDiscount,
                appliedPromotion.ShippingDiscount,
                lines,
                parsedIdempotencyKey,
                appliedPromotion.VoucherCode);
            db.Set<Order>().Add(order);
            await db.SaveChangesAsync(ct);
            if (orderTransaction is not null)
                await orderTransaction.CommitAsync(ct);
        }
        catch (Exception saveError)
        {
            Exception? rollbackFailure = null;
            if (orderTransaction is not null)
            {
                try
                {
                    await orderTransaction.RollbackAsync(CancellationToken.None);
                }
                catch (Exception rollbackError)
                {
                    logger.LogError(rollbackError, "Could not roll back voucher reservation for order {OrderId}.", orderId);
                    rollbackFailure = rollbackError;
                }
            }

            db.ChangeTracker.Clear();
            Order? existingOrder = null;
            if (parsedIdempotencyKey is Guid key)
                existingOrder = await FindByIdempotencyKeyAsync(customerId, key, CancellationToken.None);
            if (existingOrder is null && orderTransaction is not null)
                existingOrder = await FindByOrderIdAsync(orderId, CancellationToken.None);

            if (rollbackFailure is not null && existingOrder?.Id != orderId)
                throw new AggregateException(
                    $"Order creation and voucher reservation rollback both failed for order {orderId}.",
                    saveError, rollbackFailure);

            if (voucherCode is null)
                await ReleaseReservationOrThrow(stockLines, saveError, CancellationToken.None);
            if (existingOrder is not null)
            {
                if (orderTransaction is not null)
                {
                    await orderTransaction.DisposeAsync();
                    orderTransaction = null;
                }
                return await ResumeCheckoutAsync(existingOrder, ct);
            }
            throw;
        }
        finally
        {
            if (orderTransaction is not null)
                await orderTransaction.DisposeAsync();
        }

        return await CompleteCheckoutAsync(order, stockLines, ct);
    }

    private async Task<CheckoutResponse> ResumeCheckoutAsync(Order order, CancellationToken ct)
    {
        if (order.Status == OrderStatus.Cancelled) throw ApiException.Conflict();
        if (order.VoucherCode is null || order.Status != OrderStatus.Pending || order.PaymentReference is not null)
            return ToCheckoutResponse(order);

        // Current COD and MoMo Mock providers derive their result from the persisted Order ID.
        db.Attach(order);
        var stockLines = order.Items
            .GroupBy(i => (i.ProductId, i.VariantId))
            .Select(group => new StockLine(group.Key.ProductId, group.Sum(i => i.Quantity), group.Key.VariantId))
            .ToArray();
        return await CompleteCheckoutAsync(order, stockLines, ct);
    }

    private async Task<CheckoutResponse> CompleteCheckoutAsync(
        Order order, IReadOnlyList<StockLine> stockLines, CancellationToken ct)
    {
        try
        {
            if (order.Total == 0m)
            {
                order.SettleWithoutPayment();
            }
            else
            {
                var payment = await paymentService.CreatePaymentAsync(
                    new PaymentRequest(order.Id, order.Total, order.PaymentMethod), ct);
                if (!payment.Success)
                    throw ApiException.BadRequest(MessageCodes.InvalidPaymentCallback);

                order.SetPayment(payment);
            }

            order.MarkPlaced();
            await db.SaveChangesAsync(ct);
        }
        catch (Exception paymentError)
        {
            if (order.VoucherCode is not null)
            {
                await db.Entry(order).ReloadAsync(CancellationToken.None);
                order.ClearEvents();
                if (order.Status != OrderStatus.Cancelled && order.PaymentReference is not null)
                    return ToCheckoutResponse(order);
                if (order.Status == OrderStatus.Cancelled)
                    throw ApiException.Conflict();
            }
            try
            {
                if (order.VoucherCode is null)
                {
                    await db.Entry(order).ReloadAsync(CancellationToken.None);
                    order.Cancel();
                    await db.SaveChangesAsync(CancellationToken.None);
                    await inventoryService.ReleaseAsync(stockLines, CancellationToken.None);
                }
                else
                {
                    await using var compensation = await db.Database.BeginTransactionAsync(CancellationToken.None);
                    await db.Entry(order).ReloadAsync(CancellationToken.None);
                    if (order.Status != OrderStatus.Cancelled && order.PaymentReference is not null)
                        return ToCheckoutResponse(order);
                    order.Cancel();
                    if (!await customerVoucherCheckout.ReleaseAsync(
                        order.CustomerId, order.Id, order.VoucherCode, CancellationToken.None))
                        throw ApiException.Conflict();
                    await inventoryService.ReleaseAsync(stockLines, CancellationToken.None);
                    await db.SaveChangesAsync(CancellationToken.None);
                    await compensation.CommitAsync(CancellationToken.None);
                }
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

        await ClearCartBestEffortAsync(order.CustomerId, order.Id);
        return ToCheckoutResponse(order);
    }

    private Task<Order?> FindByIdempotencyKeyAsync(Guid customerId, Guid key, CancellationToken ct)
        => db.Set<Order>()
            .AsNoTracking()
            .Include(order => order.Items)
            .FirstOrDefaultAsync(
                order => order.CustomerId == customerId && order.IdempotencyKey == key,
                ct);

    private Task<Order?> FindByOrderIdAsync(Guid orderId, CancellationToken ct)
        => db.Set<Order>()
            .AsNoTracking()
            .Include(order => order.Items)
            .FirstOrDefaultAsync(order => order.Id == orderId, ct);

    private static CheckoutResponse ToCheckoutResponse(Order order)
        => new(OrderMapper.ToResponse(order), order.PaymentUrl, order.PaymentReference);

    private static void ValidatePromotion(PromotionResult promotion, decimal subtotal, decimal shippingFee)
    {
        if (shippingFee < 0
            || promotion.ItemsDiscount < 0
            || promotion.ItemsDiscount > subtotal
            || promotion.ShippingDiscount < 0
            || promotion.ShippingDiscount > shippingFee)
            throw new InvalidOperationException("Shipping or promotion returned an invalid amount.");
    }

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
