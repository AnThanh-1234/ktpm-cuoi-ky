using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Identity.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Cart.Controllers;

public sealed record CartResponse(int StatusCode, object Message, CartDto Data);

[Route("cart")]
[Authorize(Roles = Roles.Customer)]
[ProducesResponseType(typeof(CartResponse), StatusCodes.Status200OK)]
public sealed class CartController(ICartService cart, ICartItemService items, ICurrentUser user) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct) => Success(await cart.GetCartAsync(user.Id, ct));

    [HttpPost("items")]
    public async Task<IActionResult> Add(AddCartItemRequest request, CancellationToken ct)
        => Created(await items.AddItemAsync(user.Id, request, ct));

    [HttpPut("items/{productId:guid}")]
    public async Task<IActionResult> Update(
        Guid productId,
        [FromQuery] Guid? variantId,
        UpdateCartItemRequest request,
        CancellationToken ct)
        => Updated(await items.UpdateItemAsync(user.Id, productId, request, variantId, ct));

    [HttpDelete("items/{productId:guid}")]
    public async Task<IActionResult> Remove(
        Guid productId,
        [FromQuery] Guid? variantId,
        CancellationToken ct)
        => Deleted(await items.RemoveItemAsync(user.Id, productId, variantId, ct));
}
