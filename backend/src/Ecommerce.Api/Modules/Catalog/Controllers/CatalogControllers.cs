using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Catalog.Services;
using Ecommerce.Api.Modules.Identity.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Catalog.Controllers;

[Route("products")]
[AllowAnonymous]
public sealed class ProductsController(CatalogService catalog) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] ProductListQuery query, CancellationToken ct)
        => Success(await catalog.ListAsync(query, ProductScope.Public, null, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
        => Success(await catalog.GetAsync(id, ProductScope.Public, null, ct));
}

[Route("categories")]
[AllowAnonymous]
public sealed class CategoriesController(CatalogService catalog) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Tree([FromQuery] Guid? sellerId, CancellationToken ct)
        => Success(await catalog.CategoryTreeAsync(sellerId, ct));
}

[Route("shops")]
[AllowAnonymous]
public sealed class ShopsController(CatalogService catalog) : ApiControllerBase
{
    [HttpGet("{sellerId:guid}")]
    public async Task<IActionResult> Get(Guid sellerId, CancellationToken ct)
        => Success(await catalog.GetShopAsync(sellerId, ct));
}

[Route("seller/products")]
[Authorize(Roles = Roles.Seller)]
public sealed class SellerProductsController(
    CatalogService catalog,
    ICurrentUser me,
    IProductImageStorage imageStorage) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] ProductListQuery query, CancellationToken ct)
        => Success(await catalog.ListAsync(query, ProductScope.Seller, me.Id, ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
        => Success(await catalog.GetAsync(id, ProductScope.Seller, me.Id, ct));

    [HttpPost]
    public async Task<IActionResult> Create(ProductRequest request, CancellationToken ct)
        => Created(await catalog.CreateAsync(me.Id, request, ct));

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, ProductRequest request, CancellationToken ct)
        => Updated(await catalog.UpdateAsync(me.Id, id, request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await catalog.DeleteOwnedAsync(me.Id, id, ct);
        return Deleted();
    }

    [HttpPost("images")]
    [RequestSizeLimit(55_000_000)]
    public async Task<IActionResult> UploadImages([FromForm] List<IFormFile> files, CancellationToken ct)
    {
        var urls = await imageStorage.SaveAsync(files, ct);
        return Success(new { urls });
    }
}

[Route("uploads/products")]
[AllowAnonymous]
[ApiExplorerSettings(IgnoreApi = true)]
public sealed class ProductUploadsController(IProductImageStorage imageStorage) : ControllerBase
{
    [HttpGet("{fileName}")]
    public IActionResult GetImage(string fileName)
    {
        if (!imageStorage.TryOpenRead(fileName, out var stream, out var contentType) || stream is null)
            return NotFound();

        Response.Headers.CacheControl = "public, max-age=31536000, immutable";
        return File(stream, contentType);
    }
}

[Route("admin/products")]
[Authorize(Roles = Roles.Admin)]
public sealed class AdminProductsController(CatalogService catalog) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] ProductListQuery query, CancellationToken ct)
        => Success(await catalog.ListAsync(query, ProductScope.Admin, null, ct));

    [HttpPost("{id:guid}/hide")]
    public async Task<IActionResult> Hide(Guid id, CancellationToken ct)
    {
        await catalog.SetHiddenAsync(id, true, ct);
        return Updated();
    }

    [HttpPost("{id:guid}/unhide")]
    public async Task<IActionResult> Unhide(Guid id, CancellationToken ct)
    {
        await catalog.SetHiddenAsync(id, false, ct);
        return Updated();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await catalog.DeleteAsAdminAsync(id, ct);
        return Deleted();
    }
}

[Route("admin/categories")]
[Authorize(Roles = Roles.Admin)]
public sealed class AdminCategoriesController(CatalogService catalog) : ApiControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(CategoryRequest request, CancellationToken ct)
        => Created(await catalog.CreateCategoryAsync(request, ct));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await catalog.DeleteCategoryAsync(id, ct);
        return Deleted();
    }
}
