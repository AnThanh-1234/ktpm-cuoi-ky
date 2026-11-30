using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Ordering.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Ordering.Services;

public sealed class OrderService(AppDbContext db, IInventoryService inventory) : IOrderService, IOrderPaymentService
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

    public async Task CancelForCustomerAsync(Guid customerId, Guid orderId, CancellationToken ct = default)
    {
        var order = await FindOrderAsync(orderId, ct);
        if (order.CustomerId != customerId)
            throw ApiException.NotFound("order");

        order.Cancel();
        await SaveOrderAsync(order, ct);
        await inventory.ReleaseAsync(order.Items
            .GroupBy(i => i.ProductId)
            .Select(group => new StockLine(group.Key, group.Sum(i => i.Quantity)))
            .ToArray(), ct);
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

    public async Task<bool> MarkPaidAsync(Guid orderId, string? reference, CancellationToken ct = default)
    {
        var order = await FindOrderAsync(orderId, ct);
        if (order.Status == OrderStatus.Paid && order.PaymentReference == reference)
            return false;

        order.Pay(reference);
        try
        {
            await SaveOrderAsync(order, ct);
            return true;
        }
        catch (DbUpdateConcurrencyException)
        {
            await db.Entry(order).ReloadAsync(ct);
            if (order.Status == OrderStatus.Paid && order.PaymentReference == reference)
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
