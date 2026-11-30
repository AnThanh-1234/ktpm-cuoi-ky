using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Catalog.Composite;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Catalog.Entities;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Catalog.Services;

/// <summary>Ai đang xem danh sách: quyết định sản phẩm nào nhìn thấy được.</summary>
public enum ProductScope { Public, Seller, Admin }

public sealed class CatalogService(AppDbContext db, IStockReader stock) : ICatalogService
{
    // ---- Hợp đồng dùng cho module khác ----

    public async Task<ProductDto?> GetProductAsync(Guid productId, CancellationToken ct = default)
        => await db.Set<Product>().AsNoTracking().Where(p => p.Id == productId)
            .Select(p => new ProductDto(p.Id, p.SellerId, p.CategoryId, p.Name, p.Price, p.IsHidden))
            .FirstOrDefaultAsync(ct);

    public async Task<IReadOnlyList<ProductDto>> GetProductsAsync(IEnumerable<Guid> productIds, CancellationToken ct = default)
    {
        var ids = productIds.Distinct().ToArray();
        return await db.Set<Product>().AsNoTracking().Where(p => ids.Contains(p.Id))
            .Select(p => new ProductDto(p.Id, p.SellerId, p.CategoryId, p.Name, p.Price, p.IsHidden))
            .ToListAsync(ct);
    }

    // ---- Truy vấn cho API ----

    public async Task<PageDto<ProductResponse>> ListAsync(
        ProductListQuery query, ProductScope scope, Guid? sellerId, CancellationToken ct = default)
    {
        var products = db.Set<Product>().AsNoTracking().AsQueryable();
        if (scope == ProductScope.Public) products = products.Where(p => !p.IsHidden);
        if (scope == ProductScope.Seller) products = products.Where(p => p.SellerId == sellerId);

        if (!string.IsNullOrWhiteSpace(query.Keyword))
        {
            var kw = query.Keyword.Trim().ToLower();
            products = products.Where(p => p.Name.ToLower().Contains(kw));
        }

        if (query.CategoryId is { } categoryId)
        {
            var ids = (await LoadTreeAsync(ct)).Select(r => r.Find(categoryId)).FirstOrDefault(n => n is not null)?.CategoryIds();
            if (ids is null) return new PageDto<ProductResponse>([], query, 0);
            products = products.Where(p => ids.Contains(p.CategoryId));
        }

        var page = await products.OrderByDescending(p => p.CreatedAt).ThenBy(p => p.Id).ToPageAsync(query, ct);
        return await ToResponsesAsync(page, ct);
    }

    public async Task<ProductResponse> GetAsync(Guid id, ProductScope scope, Guid? sellerId, CancellationToken ct = default)
    {
        var product = await db.Set<Product>().AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, ct);
        var visible = product is not null && scope switch
        {
            ProductScope.Public => !product.IsHidden,
            ProductScope.Seller => product.SellerId == sellerId,
            _ => true,
        };
        if (!visible) throw ApiException.NotFound("product");
        return (await ToResponsesAsync([product!], ct))[0];
    }

    // ---- Seller ----

    public async Task<ProductResponse> CreateAsync(Guid sellerId, ProductRequest r, CancellationToken ct = default)
    {
        var categoryId = await RequireCategoryAsync(r.CategoryId, ct);
        var product = Product.Create(sellerId, categoryId, r.Name!, r.Description, r.Price, r.ImageUrl, r.Stock, r.ImageUrls);
        db.Set<Product>().Add(product);
        await db.SaveChangesAsync(ct);
        return (await ToResponsesAsync([product], ct))[0];
    }

    public async Task<ProductResponse> UpdateAsync(Guid sellerId, Guid id, ProductRequest r, CancellationToken ct = default)
    {
        var product = await FindOwnedAsync(sellerId, id, ct);
        product.Update(await RequireCategoryAsync(r.CategoryId, ct), r.Name!, r.Description, r.Price, r.ImageUrl, r.ImageUrls);
        await db.SaveChangesAsync(ct);
        return (await ToResponsesAsync([product], ct))[0];
    }

    public async Task DeleteOwnedAsync(Guid sellerId, Guid id, CancellationToken ct = default)
        => await DeleteAsync(await FindOwnedAsync(sellerId, id, ct), ct);

    // ---- Admin ----

    public async Task DeleteAsAdminAsync(Guid id, CancellationToken ct = default)
        => await DeleteAsync(await db.Set<Product>().FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw ApiException.NotFound("product"), ct);

    public async Task SetHiddenAsync(Guid id, bool hidden, CancellationToken ct = default)
    {
        var product = await db.Set<Product>().FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw ApiException.NotFound("product");
        product.SetHidden(hidden);
        await db.SaveChangesAsync(ct);
    }

    // ---- Danh mục (Composite) ----

    public async Task<IReadOnlyList<CategoryResponse>> CategoryTreeAsync(CancellationToken ct = default)
        => (await LoadTreeAsync(ct)).Select(r => r.ToResponse()).ToList();

    public async Task<CategoryResponse> CreateCategoryAsync(CategoryRequest r, CancellationToken ct = default)
    {
        if (r.ParentId is { } parentId && !await db.Set<Category>().AnyAsync(c => c.Id == parentId, ct))
            throw ApiException.NotFound("category");
        var category = Category.Create(r.Name!, r.ParentId);
        db.Set<Category>().Add(category);
        await db.SaveChangesAsync(ct);
        return new CategoryResponse(category.Id, category.ParentId, category.Name, 0, []);
    }

    public async Task DeleteCategoryAsync(Guid id, CancellationToken ct = default)
    {
        var category = await db.Set<Category>().FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw ApiException.NotFound("category");
        if (await db.Set<Category>().AnyAsync(c => c.ParentId == id, ct)
            || await db.Set<Product>().AnyAsync(p => p.CategoryId == id, ct))
            throw ApiException.Conflict();
        db.Set<Category>().Remove(category);
        await db.SaveChangesAsync(ct);
    }

    // ---- Nội bộ ----

    private async Task<IReadOnlyList<CategoryNode>> LoadTreeAsync(CancellationToken ct)
    {
        var categories = await db.Set<Category>().AsNoTracking().ToListAsync(ct);
        var products = await db.Set<Product>().AsNoTracking().Where(p => !p.IsHidden)
            .Select(p => new { p.Id, p.CategoryId }).ToListAsync(ct);
        return CategoryNode.BuildForest(categories, products.Select(p => (p.Id, p.CategoryId)));
    }

    private async Task<Guid> RequireCategoryAsync(Guid? categoryId, CancellationToken ct)
    {
        if (categoryId is not { } id || id == Guid.Empty)
            throw ApiException.FieldError("categoryId", MessageCodes.Required, "category");
        if (!await db.Set<Category>().AnyAsync(c => c.Id == id, ct))
            throw ApiException.FieldError("categoryId", MessageCodes.EnterCorrect, "category");
        return id;
    }

    private async Task<Product> FindOwnedAsync(Guid sellerId, Guid id, CancellationToken ct)
    {
        var product = await db.Set<Product>().FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw ApiException.NotFound("product");
        // Sản phẩm của người khác: giả vờ không tồn tại (không lộ sự tồn tại).
        if (product.SellerId != sellerId) throw ApiException.NotFound("product");
        return product;
    }

    private async Task DeleteAsync(Product product, CancellationToken ct)
    {
        product.MarkDeleted();
        db.Set<Product>().Remove(product);
        await db.SaveChangesAsync(ct);
    }

    private async Task<PageDto<ProductResponse>> ToResponsesAsync(PageDto<Product> page, CancellationToken ct)
    {
        var items = await ToResponsesAsync(page.Data, ct);
        return new PageDto<ProductResponse>(items, new PageOptions { Page = page.Page, Take = page.Take }, page.TotalItem);
    }

    private async Task<IReadOnlyList<ProductResponse>> ToResponsesAsync(IReadOnlyList<Product> products, CancellationToken ct)
    {
        if (products.Count == 0) return [];
        var stocks = await stock.GetStockAsync(products.Select(p => p.Id), ct);
        var categoryIds = products.Select(p => p.CategoryId).Distinct().ToArray();
        var names = await db.Set<Category>().AsNoTracking().Where(c => categoryIds.Contains(c.Id))
            .ToDictionaryAsync(c => c.Id, c => c.Name, ct);
        return products.Select(p => new ProductResponse(
            p.Id, p.SellerId, p.CategoryId, names.GetValueOrDefault(p.CategoryId), p.Name, p.Description,
            p.Price, p.ImageUrl, p.ImageUrls, p.IsHidden, stocks.GetValueOrDefault(p.Id), p.CreatedAt)).ToList();
    }
}
