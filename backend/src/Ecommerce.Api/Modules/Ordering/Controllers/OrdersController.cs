using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Ordering.Controllers;

[Route("orders")]
[Authorize(Roles = Roles.Customer)]
public sealed class OrdersController(ICheckoutService checkout, IOrderService orders, ICurrentUser user)
    : ApiControllerBase
{
    [HttpPost("checkout")]
    [ProducesResponseType(typeof(Responsive), StatusCodes.Status200OK)]
    public async Task<IActionResult> Checkout(
        CheckoutRequest request,
        [FromHeader(Name = "Idempotency-Key")] string? idempotencyKey,
        CancellationToken ct)
        => Created(await checkout.CheckoutAsync(user.Id, request, ct, idempotencyKey));

    [HttpGet]
    [ProducesResponseType(typeof(Responsive), StatusCodes.Status200OK)]
    public async Task<IActionResult> List([FromQuery] OrderListQuery query, CancellationToken ct)
        => Success(await orders.ListForCustomerAsync(user.Id, query, ct));

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(Responsive), StatusCodes.Status200OK)]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
        => Success(await orders.GetForCustomerAsync(user.Id, id, ct));

    [HttpPost("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct)
    {
        await orders.CancelForCustomerAsync(user.Id, id, ct);
        return Updated();
    }
}

[Route("seller/orders")]
[Authorize(Roles = Roles.Seller)]
public sealed class SellerOrdersController(IOrderService orders, ICurrentUser user) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] OrderListQuery query, CancellationToken ct)
        => Success(await orders.ListForSellerAsync(user.Id, query, ct));

    [HttpPost("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, UpdateOrderStatusRequest request, CancellationToken ct)
    {
        await orders.TransitionForSellerAsync(user.Id, id, request.Status, ct);
        return Updated();
    }
}

[Route("admin/orders")]
[Authorize(Roles = Roles.Admin)]
public sealed class AdminOrdersController(IOrderService orders) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] OrderListQuery query, CancellationToken ct)
        => Success(await orders.ListAllAsync(query, ct));

    [HttpPost("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, UpdateOrderStatusRequest request, CancellationToken ct)
    {
        await orders.TransitionForAdminAsync(id, request.Status, ct);
        return Updated();
    }
}
