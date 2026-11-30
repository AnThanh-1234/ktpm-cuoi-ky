using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Catalog.Services;
using Ecommerce.Api.Modules.Identity.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Catalog.Controllers;

/// <summary>Công khai: ai cũng xem được sản phẩm đang hiển thị.</summary>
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
    /// <summary>Cây danh mục kèm số sản phẩm của cả nhánh (Composite).</summary>
    [HttpGet]
    public async Task<IActionResult> Tree(CancellationToken ct) => Success(await catalog.CategoryTreeAsync(ct));
}

/// <summary>Seller chỉ thao tác trên sản phẩm của chính mình (SellerId lấy từ phiên đăng nhập).</summary>
[Route("seller/products")]
[Authorize(Roles = Roles.Seller)]
public sealed class SellerProductsController(CatalogService catalog, ICurrentUser me, IWebHostEnvironment env) : ApiControllerBase
{
    private const long MaxImageBytes = 5 * 1024 * 1024;
    private const int MaxImagesPerRequest = 10;
    private static readonly HashSet<string> AllowedExtensions =
        new(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".webp", ".gif" };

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

    /// <summary>Upload một hoặc nhiều ảnh sản phẩm (multipart/form-data, trường files).</summary>
    [HttpPost("images")]
    [RequestSizeLimit(55_000_000)]
    public async Task<IActionResult> UploadImages([FromForm] List<IFormFile> files, CancellationToken ct)
    {
        if (files is null || files.Count == 0 || files.Count > MaxImagesPerRequest)
            throw ApiException.BadRequest(MessageCodes.BadBody);

        var root = env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot");
        var folder = Path.Combine(root, "uploads", "products");
        Directory.CreateDirectory(folder);

        var urls = new List<string>(files.Count);
        foreach (var file in files)
        {
            var ext = Path.GetExtension(file.FileName);
            if (file.Length <= 0 || file.Length > MaxImageBytes
                || !AllowedExtensions.Contains(ext)
                || !file.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
            {
                throw ApiException.BadRequest(MessageCodes.BadBody);
            }

            var fileName = $"{Guid.NewGuid():N}{ext.ToLowerInvariant()}";
            var fullPath = Path.Combine(folder, fileName);
            await using var stream = System.IO.File.Create(fullPath);
            await file.CopyToAsync(stream, ct);
            urls.Add($"/uploads/products/{fileName}");
        }

        return Success(new { urls });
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
