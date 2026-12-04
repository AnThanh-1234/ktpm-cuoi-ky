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
    /// <summary>Lấy danh sách sản phẩm công khai (không bị ẩn), hỗ trợ tìm kiếm, lọc danh mục/shop và phân trang.</summary>
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] ProductListQuery query, CancellationToken ct)
        => Success(await catalog.ListAsync(query, ProductScope.Public, null, ct));

    /// <summary>Xem chi tiết một sản phẩm công khai theo Id (kèm biến thể, tồn kho và thông tin shop).</summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
        => Success(await catalog.GetAsync(id, ProductScope.Public, null, ct));
}

[Route("categories")]
[AllowAnonymous]
public sealed class CategoriesController(CatalogService catalog) : ApiControllerBase
{
    /// <summary>Cây danh mục kèm số sản phẩm của cả nhánh (Composite); có thể lọc theo cửa hàng.</summary>
    [HttpGet]
    public async Task<IActionResult> Tree([FromQuery] Guid? sellerId, CancellationToken ct)
        => Success(await catalog.CategoryTreeAsync(sellerId, ct));
}

[Route("shops")]
[AllowAnonymous]
public sealed class ShopsController(CatalogService catalog) : ApiControllerBase
{
    /// <summary>Thông tin công khai của Shop (người bán) khi khách bấm "Xem Shop".</summary>
    [HttpGet("{sellerId:guid}")]
    public async Task<IActionResult> Get(Guid sellerId, CancellationToken ct)
        => Success(await catalog.GetShopAsync(sellerId, ct));
}

/// <summary>Seller chỉ thao tác trên sản phẩm của chính mình (SellerId lấy từ phiên đăng nhập).</summary>
[Route("seller/products")]
[Authorize(Roles = Roles.Seller)]
public sealed class SellerProductsController(
    CatalogService catalog,
    ICurrentUser me,
    IProductImageStorage imageStorage) : ApiControllerBase
{
    /// <summary>Lấy danh sách sản phẩm của chính Seller đang đăng nhập (có lọc và phân trang).</summary>
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] ProductListQuery query, CancellationToken ct)
        => Success(await catalog.ListAsync(query, ProductScope.Seller, me.Id, ct));

    /// <summary>Xem chi tiết một sản phẩm thuộc quyền sở hữu của Seller đang đăng nhập.</summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct)
        => Success(await catalog.GetAsync(id, ProductScope.Seller, me.Id, ct));

    /// <summary>Tạo mới sản phẩm (kèm danh sách ảnh và biến thể SKU nếu có) cho Seller đang đăng nhập.</summary>
    [HttpPost]
    public async Task<IActionResult> Create(ProductRequest request, CancellationToken ct)
        => Created(await catalog.CreateAsync(me.Id, request, ct));

    /// <summary>Cập nhật thông tin, ảnh và biến thể của sản phẩm thuộc Seller đang đăng nhập.</summary>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, ProductRequest request, CancellationToken ct)
        => Updated(await catalog.UpdateAsync(me.Id, id, request, ct));

    /// <summary>Xóa sản phẩm thuộc quyền sở hữu của Seller đang đăng nhập (đồng thời dọn tồn kho và ảnh).</summary>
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
        var urls = await imageStorage.SaveAsync(files, ct);
        return Success(new { urls });
    }
}

/// <summary>Phục vụ file ảnh đã upload (hỗ trợ cả Uploads:Root tùy biến và tạo thư mục lười khi container read-only).</summary>
[Route("uploads/products")]
[AllowAnonymous]
[ApiExplorerSettings(IgnoreApi = true)]
public sealed class ProductUploadsController(IProductImageStorage imageStorage) : ControllerBase
{
    /// <summary>Trả về luồng file ảnh sản phẩm theo tên file đã chuẩn hóa, kèm header cache dài hạn.</summary>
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
    /// <summary>Admin xem toàn bộ sản phẩm trong hệ thống (bao gồm cả sản phẩm đang bị ẩn).</summary>
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] ProductListQuery query, CancellationToken ct)
        => Success(await catalog.ListAsync(query, ProductScope.Admin, null, ct));

    /// <summary>Admin ẩn một sản phẩm khỏi gian hàng công khai.</summary>
    [HttpPost("{id:guid}/hide")]
    public async Task<IActionResult> Hide(Guid id, CancellationToken ct)
    {
        await catalog.SetHiddenAsync(id, true, ct);
        return Updated();
    }

    /// <summary>Admin hiển thị lại một sản phẩm đã bị ẩn.</summary>
    [HttpPost("{id:guid}/unhide")]
    public async Task<IActionResult> Unhide(Guid id, CancellationToken ct)
    {
        await catalog.SetHiddenAsync(id, false, ct);
        return Updated();
    }

    /// <summary>Admin xóa bất kỳ sản phẩm vi phạm nào khỏi hệ thống.</summary>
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
    /// <summary>Admin tạo mới một danh mục gốc hoặc danh mục con.</summary>
    [HttpPost]
    public async Task<IActionResult> Create(CategoryRequest request, CancellationToken ct)
        => Created(await catalog.CreateCategoryAsync(request, ct));

    /// <summary>Admin xóa một danh mục (bị chặn 409 nếu còn danh mục con hoặc sản phẩm).</summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await catalog.DeleteCategoryAsync(id, ct);
        return Deleted();
    }
}
