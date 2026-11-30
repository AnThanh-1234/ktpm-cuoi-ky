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
        var variants = ValidateVariants(r.Variants, r.Price);
        var initialStock = variants.Count > 0 ? variants.Sum(v => v.Stock) : r.Stock;

        var product = Product.Create(sellerId, categoryId, r.Name!, r.Description, r.Price, r.ImageUrl, initialStock, r.ImageUrls);
        db.Set<Product>().Add(product);
        for (var i = 0; i < variants.Count; i++)
        {
            var v = variants[i];
            db.Set<ProductVariant>().Add(ProductVariant.Create(product.Id, v.Sku, v.Price, v.Stock, v.Attributes, i));
        }

        await db.SaveChangesAsync(ct);
        return (await ToResponsesAsync([product], ct))[0];
    }

    public async Task<ProductResponse> UpdateAsync(Guid sellerId, Guid id, ProductRequest r, CancellationToken ct = default)
    {
        var product = await FindOwnedAsync(sellerId, id, ct);
        var categoryId = await RequireCategoryAsync(r.CategoryId, ct);
        var incoming = ValidateVariants(r.Variants, r.Price);

        product.Update(categoryId, r.Name!, r.Description, r.Price, r.ImageUrl, r.ImageUrls);

        if (r.Variants is not null)
        {
            var existing = await db.Set<ProductVariant>().Where(v => v.ProductId == product.Id).ToListAsync(ct);
            var existingById = existing.ToDictionary(v => v.Id);
            var keptIds = new HashSet<Guid>();

            for (var i = 0; i < incoming.Count; i++)
            {
                var v = incoming[i];
                if (v.Id is { } vid && existingById.TryGetValue(vid, out var match))
                {
                    match.Update(v.Sku, v.Price, v.Stock, v.Attributes, i);
                    keptIds.Add(vid);
                }
                else
                {
                    db.Set<ProductVariant>().Add(ProductVariant.Create(product.Id, v.Sku, v.Price, v.Stock, v.Attributes, i));
                }
            }

            foreach (var old in existing.Where(v => !keptIds.Contains(v.Id)))
                db.Set<ProductVariant>().Remove(old);

            if (incoming.Count > 0)
                product.SyncTotalStock(incoming.Sum(v => v.Stock));
        }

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
        var variants = await db.Set<ProductVariant>().Where(v => v.ProductId == product.Id).ToListAsync(ct);
        if (variants.Count > 0) db.Set<ProductVariant>().RemoveRange(variants);
        db.Set<Product>().Remove(product);
        await db.SaveChangesAsync(ct);
    }

    private sealed record NormalizedVariant(
        Guid? Id, string? Sku, decimal Price, int Stock, Dictionary<string, string> Attributes);

    private static List<NormalizedVariant> ValidateVariants(List<ProductVariantRequest>? raw, decimal basePrice)
    {
        if (raw is null || raw.Count == 0) return [];
        if (raw.Count > 100)
            throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "variants", "1", "100");

        var result = new List<NormalizedVariant>(raw.Count);
        var seenKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var optionValuesByGroup = new Dictionary<string, HashSet<string>>(StringComparer.OrdinalIgnoreCase);

        foreach (var v in raw)
        {
            var price = v.Price ?? basePrice;
            if (price < 0.01m || price > 1_000_000_000m)
                throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "price", "0.01", "1000000000");
            if (v.Stock < 0 || v.Stock > 100_000)
                throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "stock", "0", "100000");

            var sku = string.IsNullOrWhiteSpace(v.Sku) ? null : v.Sku.Trim();
            if (sku is not null && sku.Length > 64)
                throw ApiException.FieldError("variants", MessageCodes.MaxLength, "variants", "64");

            var attrs = new Dictionary<string, string>(StringComparer.Ordinal);
            if (v.Attributes is not null)
            {
                foreach (var (k, val) in v.Attributes)
                {
                    var key = k?.Trim() ?? "";
                    var value = val?.Trim() ?? "";
                    if (string.IsNullOrEmpty(key) || string.IsNullOrEmpty(value) || key.Length > 50 || value.Length > 100)
                        throw ApiException.FieldError("variants", MessageCodes.EnterCorrect, "variants");
                    attrs[key] = value;

                    if (!optionValuesByGroup.TryGetValue(key, out var values))
                    {
                        values = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                        optionValuesByGroup[key] = values;
                    }
                    values.Add(value);
                }
            }

            if (attrs.Count is < 1 or > 2)
                throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "variants", "1", "2");

            var signature = string.Join("|", attrs
                .OrderBy(kv => kv.Key, StringComparer.OrdinalIgnoreCase)
                .Select(kv => $"{kv.Key.ToLowerInvariant()}={kv.Value.ToLowerInvariant()}"));
            if (!seenKeys.Add(signature))
                throw ApiException.FieldError("variants", MessageCodes.AlreadyExists, "variants");

            result.Add(new NormalizedVariant(v.Id, sku, price, v.Stock, attrs));
        }

        // Tối đa 2 nhóm tùy chọn (vd: Size, Màu), mỗi nhóm tối đa 10 giá trị.
        if (optionValuesByGroup.Count > 2)
            throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "variants", "1", "2");
        if (optionValuesByGroup.Values.Any(set => set.Count > 10))
            throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "variants", "1", "10");

        return result;
    }

    private async Task<PageDto<ProductResponse>> ToResponsesAsync(PageDto<Product> page, CancellationToken ct)
    {
        var items = await ToResponsesAsync(page.Data, ct);
        return new PageDto<ProductResponse>(items, new PageOptions { Page = page.Page, Take = page.Take }, page.TotalItem);
    }

    private async Task<IReadOnlyList<ProductResponse>> ToResponsesAsync(IReadOnlyList<Product> products, CancellationToken ct)
    {
        if (products.Count == 0) return [];
        var productIds = products.Select(p => p.Id).ToArray();
        var stocks = await stock.GetStockAsync(productIds, ct);
        var variantsByProduct = (await db.Set<ProductVariant>().AsNoTracking()
            .Where(v => productIds.Contains(v.ProductId))
            .OrderBy(v => v.SortOrder)
            .ToListAsync(ct))
            .GroupBy(v => v.ProductId)
            .ToDictionary(
                g => g.Key,
                g => (IReadOnlyList<ProductVariantResponse>)g
                    .Select(v => new ProductVariantResponse(v.Id, v.Sku, v.Price, v.Stock, v.Attributes))
                    .ToList());
        var categoryIds = products.Select(p => p.CategoryId).Distinct().ToArray();
        var names = await db.Set<Category>().AsNoTracking().Where(c => categoryIds.Contains(c.Id))
            .ToDictionaryAsync(c => c.Id, c => c.Name, ct);
        return products.Select(p =>
        {
            var variants = variantsByProduct.GetValueOrDefault(p.Id) ?? [];
            var totalStock = variants.Count > 0 ? variants.Sum(v => v.Stock) : stocks.GetValueOrDefault(p.Id);
            return new ProductResponse(
                p.Id, p.SellerId, p.CategoryId, names.GetValueOrDefault(p.CategoryId), p.Name, p.Description,
                p.Price, p.ImageUrl, p.ImageUrls, variants, p.IsHidden, totalStock, p.CreatedAt);
        }).ToList();
    }
}
