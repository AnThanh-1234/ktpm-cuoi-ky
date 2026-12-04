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
    /// <summary>Để trống để chỉnh tồn kho sản phẩm đơn; truyền VariantId để chỉnh tồn kho biến thể cụ thể.</summary>
    public Guid? VariantId { get; set; }
}

public sealed class SetStockBatchItem
{
    public Guid? VariantId { get; set; }
    [Range(0, 100_000)] public int Quantity { get; set; }
}

public sealed class SetStockBatchRequest
{
    [Required, MinLength(1), MaxLength(100)]
    public List<SetStockBatchItem> Items { get; set; } = [];
}

/// <summary>Seller chỉnh tồn kho sản phẩm/biến thể của mình; Admin chỉnh được mọi sản phẩm.</summary>
[Route("products/{id:guid}/stock")]
[Authorize(Roles = $"{Roles.Seller},{Roles.Admin}")]
public sealed class StockController(StockService stock, ICatalogService catalog, ICurrentUser me) : ApiControllerBase
{
    /// <summary>Đặt lại số lượng tồn kho tuyệt đối cho 1 sản phẩm đơn hoặc 1 biến thể cụ thể (khi có VariantId).</summary>
    [HttpPut]
    public async Task<IActionResult> Set(Guid id, SetStockRequest request, CancellationToken ct)
    {
        var product = await RequireAuthorizedProductAsync(id, ct);

        if (request.VariantId is { } variantId)
        {
            if (variantId == Guid.Empty || product.Variants?.Any(v => v.Id == variantId) != true)
                throw ApiException.NotFound("variant");

            await stock.SetStockAsync(id, request.Quantity, variantId, ct);
            return Updated(new { productId = id, variantId, quantity = request.Quantity });
        }

        await stock.SetStockAsync(id, request.Quantity, null, ct);
        return Updated(new { productId = id, quantity = request.Quantity });
    }

    /// <summary>Cập nhật tồn kho hàng loạt cho nhiều biến thể của cùng 1 sản phẩm trong 1 request + 1 transaction.</summary>
    [HttpPut("batch")]
    public async Task<IActionResult> SetBatch(Guid id, SetStockBatchRequest request, CancellationToken ct)
    {
        var product = await RequireAuthorizedProductAsync(id, ct);
        var validVariantIds = (product.Variants ?? []).Select(v => v.Id).ToHashSet();

        var updates = new List<(Guid? VariantId, int Quantity)>(request.Items.Count);
        foreach (var item in request.Items)
        {
            if (item.VariantId is { } variantId)
            {
                if (variantId == Guid.Empty || !validVariantIds.Contains(variantId))
                    throw ApiException.NotFound("variant");
            }

            updates.Add((item.VariantId, item.Quantity));
        }

        await stock.SetStockBatchAsync(id, updates, ct);
        return Updated(new { productId = id, updated = updates.Count });
    }

    /// <summary>Đọc sản phẩm qua ICatalogService và xác nhận Seller chỉ được chỉnh tồn kho sản phẩm của chính mình (Admin chỉnh mọi sản phẩm).</summary>
    private async Task<ProductDto> RequireAuthorizedProductAsync(Guid id, CancellationToken ct)
    {
        var product = await catalog.GetProductAsync(id, ct);
        // Sản phẩm của người khác: giả vờ không tồn tại (giống Catalog).
        if (product is null || (me.Role == Roles.Seller && product.SellerId != me.Id))
            throw ApiException.NotFound("product");
        return product;
    }
}
