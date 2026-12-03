using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Ordering.Entities;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Ordering.Services;

public sealed class OrderService(
    AppDbContext db,
    IInventoryService inventory,
    ICustomerVoucherCheckout customerVoucherCheckout,
    ILogger<OrderService> logger) : IOrderService, IOrderPaymentService
{
    public async Task<PageDto<OrderResponse>> ListForCustomerAsync(
        Guid customerId,
        OrderListQuery query,
        CancellationToken ct = default)
    {
        var orders = db.Set<Order>().AsNoTracking()
            .Where(o => o.CustomerId == customerId)
            .Include(o => o.Items)
            .OrderByDescending(o => o.CreatedAt)
            .ThenBy(o => o.Id);
        var page = await orders.ToPageAsync(query, ct);
        return page.Map(OrderMapper.ToResponse);
    }

    public async Task<OrderResponse> GetForCustomerAsync(
        Guid customerId,
        Guid orderId,
        CancellationToken ct = default)
    {
        var order = await db.Set<Order>().AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.CustomerId == customerId, ct)
            ?? throw ApiException.NotFound("order");
        return OrderMapper.ToResponse(order);
    }

    public async Task<OrderResponse> GetByIdAsync(Guid orderId, CancellationToken ct = default)
        => OrderMapper.ToResponse(await FindOrderAsync(orderId, ct));

    public async Task SetTrackingIdAsync(Guid orderId, string trackingId, CancellationToken ct = default)
    {
        var order = await FindOrderAsync(orderId, ct);
        order.SetTrackingId(trackingId);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateConcurrencyException)
        {
            await db.Entry(order).ReloadAsync(ct);
            order.SetTrackingId(trackingId);
            await db.SaveChangesAsync(ct);
        }
    }

    public async Task CancelForCustomerAsync(Guid customerId, Guid orderId, CancellationToken ct = default)
    {
        var order = await FindOrderAsync(orderId, ct);
        if (order.CustomerId != customerId)
            throw ApiException.NotFound("order");

        var stockLines = order.Items
            .GroupBy(i => (i.ProductId, i.VariantId))
            .Select(group => new StockLine(group.Key.ProductId, group.Sum(i => i.Quantity), group.Key.VariantId))
            .ToArray();

        if (order.VoucherCode is not null)
        {
            if (order.Status == OrderStatus.Cancelled) return;
            await using var transaction = await db.Database.BeginTransactionAsync(ct);
            try
            {
                order.Cancel();
                if (!await customerVoucherCheckout.ReleaseAsync(customerId, order.Id, order.VoucherCode, ct))
                    throw ApiException.Conflict();
                await inventory.ReleaseAsync(stockLines, ct);
                await SaveOrderAsync(order, ct);
                await transaction.CommitAsync(ct);
                return;
            }
            catch (Exception cancellationError)
            {
                try
                {
                    await transaction.RollbackAsync(CancellationToken.None);
                    await db.Entry(order).ReloadAsync(CancellationToken.None);
                    order.ClearEvents();
                }
                catch (Exception rollbackError)
                {
                    logger.LogError(rollbackError, "Could not roll back voucher cancellation for order {OrderId}.", order.Id);
                    throw new AggregateException(
                        $"Order cancellation and voucher rollback both failed for order {order.Id}.",
                        cancellationError,
                        rollbackError);
                }

                if (order.Status == OrderStatus.Cancelled && cancellationError is ApiException { StatusCode: 409 })
                    return;
                throw;
            }
        }

        order.Cancel();
        try
        {
            await inventory.ReleaseAsync(stockLines, ct);
        }
        catch (Exception releaseError)
        {
            try
            {
                await db.Entry(order).ReloadAsync(CancellationToken.None);
                order.ClearEvents();
            }
            catch (Exception reloadError)
            {
                logger.LogError(
                    reloadError,
                    "Could not reload order {OrderId} after stock release failed.",
                    order.Id);
                throw new AggregateException(
                    $"Stock release and order reload both failed for order {order.Id}.",
                    releaseError,
                    reloadError);
            }

            throw;
        }
        try
        {
            await SaveOrderAsync(order, ct);
        }
        catch (Exception saveError)
        {
            try
            {
                if (!await inventory.TryReserveAsync(stockLines, CancellationToken.None))
                    throw new InvalidOperationException("Could not restore stock after order cancellation failed.");
            }
            catch (Exception reserveError)
            {
                logger.LogError(reserveError, "Could not restore stock after cancellation failed for order {OrderId}", order.Id);
                throw new AggregateException(
                    $"Order cancellation and stock compensation both failed for order {order.Id}.",
                    saveError,
                    reserveError);
            }

            throw;
        }
    }

    public async Task<PageDto<SellerOrderResponse>> ListForSellerAsync(
        Guid sellerId,
        OrderListQuery query,
        CancellationToken ct = default)
    {
        var orders = db.Set<Order>().AsNoTracking()
            .Where(o => o.Items.Any(i => i.SellerId == sellerId))
            .Include(o => o.Items)
            .OrderByDescending(o => o.CreatedAt)
            .ThenBy(o => o.Id);
        var page = await orders.ToPageAsync(query, ct);
        return page.Map(order => OrderMapper.ToSellerResponse(order, sellerId));
    }

    public Task TransitionForSellerAsync(
        Guid sellerId, Guid orderId, OrderStatus target, CancellationToken ct = default)
        => TransitionAsync(orderId, target, sellerId, ct);

    public async Task<PageDto<OrderResponse>> ListAllAsync(OrderListQuery query, CancellationToken ct = default)
    {
        var orders = db.Set<Order>().AsNoTracking()
            .Include(o => o.Items)
            .OrderByDescending(o => o.CreatedAt)
            .ThenBy(o => o.Id);
        var page = await orders.ToPageAsync(query, ct);
        return page.Map(OrderMapper.ToResponse);
    }

    public Task TransitionForAdminAsync(Guid orderId, OrderStatus target, CancellationToken ct = default)
        => TransitionAsync(orderId, target, null, ct);

    public async Task<bool> MarkPaidAsync(
        Guid orderId,
        string method,
        string? reference,
        CancellationToken ct = default)
    {
        var order = await FindOrderAsync(orderId, ct);
        if (!string.Equals(order.PaymentMethod, method, StringComparison.OrdinalIgnoreCase))
        {
            logger.LogWarning(
                "Ignoring payment callback for order {OrderId}: callback method {CallbackMethod} does not match order method {OrderMethod}.",
                orderId,
                method,
                order.PaymentMethod);
            return false;
        }

        if (order.Status == OrderStatus.Paid)
        {
            if (order.PaymentReference != reference)
            {
                logger.LogWarning(
                    "Ignoring duplicate payment callback for paid order {OrderId} with a different reference.",
                    orderId);
            }

            return false;
        }

        if (order.Status == OrderStatus.Cancelled)
        {
            logger.LogWarning(
                "Payment callback received for cancelled order {OrderId}; manual reconciliation may be required.",
                orderId);
            return false;
        }

        if (order.Status != OrderStatus.Pending)
        {
            logger.LogWarning(
                "Ignoring payment callback for order {OrderId} in unexpected state {OrderStatus}.",
                orderId,
                order.Status);
            return false;
        }

        order.Pay(reference);
        try
        {
            await db.SaveChangesAsync(ct);
            return true;
        }
        catch (DbUpdateConcurrencyException)
        {
            await db.Entry(order).ReloadAsync(ct);
            order.ClearEvents();
            if (order.Status == OrderStatus.Paid)
            {
                if (order.PaymentReference != reference)
                {
                    logger.LogWarning(
                        "Ignoring concurrent duplicate payment callback for paid order {OrderId} with a different reference.",
                        orderId);
                }

                return false;
            }

            if (order.Status == OrderStatus.Cancelled)
            {
                logger.LogWarning(
                    "Payment callback raced with cancellation for order {OrderId}; manual reconciliation may be required.",
                    orderId);
                return false;
            }

            if (order.Status is OrderStatus.Confirmed or OrderStatus.Shipping or OrderStatus.Delivered)
                return false;

            throw ApiException.Conflict();
        }
    }

    private async Task TransitionAsync(
        Guid orderId,
        OrderStatus target,
        Guid? sellerId,
        CancellationToken ct)
    {
        var order = await FindOrderAsync(orderId, ct);
        if (sellerId.HasValue)
        {
            if (!order.Items.Any(i => i.SellerId == sellerId.Value))
                throw ApiException.NotFound("order");
            if (order.Items.Any(i => i.SellerId != sellerId.Value))
                throw ApiException.Forbidden();
        }

        if (target == OrderStatus.Confirmed && order.VoucherCode is not null)
        {
            if (order.Status is OrderStatus.Confirmed or OrderStatus.Shipping or OrderStatus.Delivered) return;
            if (order.Status == OrderStatus.Pending && order.PaymentReference is null)
                throw ApiException.Conflict();
            await using var transaction = await db.Database.BeginTransactionAsync(ct);
            try
            {
                order.Confirm();
                if (!await customerVoucherCheckout.ConsumeAsync(
                    order.CustomerId, order.Id, order.VoucherCode, ct))
                    throw ApiException.Conflict();
                await db.SaveChangesAsync(ct);
                await transaction.CommitAsync(ct);
                return;
            }
            catch (DbUpdateConcurrencyException concurrencyError)
            {
                try
                {
                    await transaction.RollbackAsync(CancellationToken.None);
                    await db.Entry(order).ReloadAsync(CancellationToken.None);
                    order.ClearEvents();
                }
                catch (Exception rollbackError)
                {
                    logger.LogError(rollbackError, "Could not roll back voucher confirmation for order {OrderId}.", order.Id);
                    throw new AggregateException(
                        $"Order confirmation and voucher rollback both failed for order {order.Id}.",
                        concurrencyError,
                        rollbackError);
                }

                if (order.Status is OrderStatus.Confirmed or OrderStatus.Shipping or OrderStatus.Delivered) return;
                throw ApiException.Conflict();
            }
            catch (Exception confirmationError)
            {
                try
                {
                    await transaction.RollbackAsync(CancellationToken.None);
                    await db.Entry(order).ReloadAsync(CancellationToken.None);
                    order.ClearEvents();
                }
                catch (Exception rollbackError)
                {
                    logger.LogError(rollbackError, "Could not roll back voucher confirmation for order {OrderId}.", order.Id);
                    throw new AggregateException(
                        $"Order confirmation and voucher rollback both failed for order {order.Id}.",
                        confirmationError,
                        rollbackError);
                }

                throw;
            }
        }

        switch (target)
        {
            case OrderStatus.Confirmed:
                order.Confirm();
                break;
            case OrderStatus.Shipping:
                order.Ship();
                break;
            case OrderStatus.Delivered:
                order.Deliver();
                break;
            default:
                throw ApiException.BadRequest(MessageCodes.InvalidTransition, order.Status.ToString(), target.ToString());
        }

        await db.SaveChangesAsync(ct);
    }

    private async Task<Order> FindOrderAsync(Guid orderId, CancellationToken ct)
        => await db.Set<Order>().Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId, ct)
            ?? throw ApiException.NotFound("order");

    private async Task SaveOrderAsync(Order order, CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateConcurrencyException)
        {
            throw ApiException.Conflict();
        }
    }
}
