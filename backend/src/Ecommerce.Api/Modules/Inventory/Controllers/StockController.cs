using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Inventory.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Inventory.Controllers;

public sealed class SetStockRequest
{
    [Range(0, 100_000)] public int Quantity { get; set; }
}

/// <summary>Seller chỉnh tồn kho sản phẩm của mình; Admin chỉnh được mọi sản phẩm.</summary>
[Route("products/{id:guid}/stock")]
[Authorize(Roles = $"{Roles.Seller},{Roles.Admin}")]
public sealed class StockController(StockService stock, ICatalogService catalog, ICurrentUser me) : ApiControllerBase
{
    [HttpPut]
    public async Task<IActionResult> Set(Guid id, SetStockRequest request, CancellationToken ct)
    {
        var product = await catalog.GetProductAsync(id, ct);
        // Sản phẩm của người khác: giả vờ không tồn tại (giống Catalog).
        if (product is null || (me.Role == Roles.Seller && product.SellerId != me.Id))
            throw ApiException.NotFound("product");

        await stock.SetStockAsync(id, request.Quantity, ct);
        return Updated(new { productId = id, quantity = request.Quantity });
    }
}
