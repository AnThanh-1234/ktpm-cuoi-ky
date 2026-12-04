using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Catalog.Composite;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Catalog.Entities;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Catalog.Services;

/// <summary>Ai đang xem danh sách: quyết định sản phẩm nào nhìn thấy được.</summary>
/// <summary>
/// Chế độ phân quyền truy vấn sản phẩm dùng chung giữa 3 nhóm API:
/// - Public: khách hàng công khai (chỉ thấy sản phẩm không bị ẩn).
/// - Seller: người bán quản lý kho hàng (chỉ thấy sản phẩm của chính mình, kể cả đang bị ẩn).
/// - Admin: quản trị viên kiểm duyệt (thấy toàn bộ sản phẩm trong hệ thống).
/// </summary>
public enum ProductScope { Public, Seller, Admin }

/// <summary>
/// Service nghiệp vụ trung tâm của module Catalog (đồng thời triển khai <see cref="ICatalogService"/> cho module khác).
/// Quản lý tìm kiếm/lọc sản phẩm theo cây danh mục (Composite), CRUD sản phẩm + biến thể SKU, quản lý danh mục
/// và điều phối kiểm tra ảnh/dọn ảnh mồ côi. Tồn kho thực tế được đọc qua <see cref="IStockReader"/> (thuộc Inventory).
/// </summary>
public sealed class CatalogService(
    AppDbContext db,
    IStockReader stock,
    IProductVariantValidator variantValidator,
    IProductImageValidator imageValidator,
    IProductImageStorage imageStorage,
    ISellerProfileReader sellerProfiles) : ICatalogService
{
    // ---- Hợp đồng dùng cho module khác (ICatalogService) ----

    /// <summary>
    /// Lấy thông tin cơ bản (kèm danh sách biến thể SKU) của 1 sản phẩm theo Id.
    /// Dành cho các module khác như Inventory, Cart, Ordering đọc qua interface <see cref="ICatalogService"/>.
    /// </summary>
    public async Task<ProductDto?> GetProductAsync(Guid productId, CancellationToken ct = default)
        => (await GetProductsAsync([productId], ct)).FirstOrDefault();

    /// <summary>
    /// Lấy hàng loạt nhiều sản phẩm theo danh sách Id trong cố định 2 câu SQL (1 câu lấy sản phẩm + 1 câu lấy biến thể).
    /// Giúp tránh lỗi truy vấn N+1 khi Cart hoặc Checkout cần kiểm tra nhiều sản phẩm trong cùng một giỏ hàng.
    /// </summary>
    public async Task<IReadOnlyList<ProductDto>> GetProductsAsync(IEnumerable<Guid> productIds, CancellationToken ct = default)
    {
        // Loại bỏ Id trùng lặp ngay từ đầu để câu SQL WHERE id IN (...) gọn nhất.
        var ids = productIds.Distinct().ToArray();
        if (ids.Length == 0) return [];

        // Truy vấn 1: đọc đúng các cột cần thiết bằng AsNoTracking() vì chỉ phục vụ đọc.
        var products = await db.Set<Product>().AsNoTracking()
            .Where(p => ids.Contains(p.Id))
            .Select(p => new { p.Id, p.SellerId, p.CategoryId, p.Name, p.Price, p.IsHidden })
            .ToListAsync(ct);
        if (products.Count == 0) return [];

        // Truy vấn 2: gom toàn bộ biến thể của các sản phẩm vừa tìm thấy theo đúng thứ tự SortOrder rồi nhóm theo ProductId.
        var loadedIds = products.Select(p => p.Id).ToArray();
        var variantsByProduct = (await db.Set<ProductVariant>().AsNoTracking()
            .Where(v => loadedIds.Contains(v.ProductId))
            .OrderBy(v => v.SortOrder)
            .ToListAsync(ct))
            .GroupBy(v => v.ProductId)
            .ToDictionary(
                g => g.Key,
                g => (IReadOnlyList<ProductVariantDto>)g
                    .Select(v => new ProductVariantDto(v.Id, v.ProductId, v.Sku, v.Price, v.Attributes, v.ImageUrl))
                    .ToList());

        return products
            .Select(p => new ProductDto(
                p.Id, p.SellerId, p.CategoryId, p.Name, p.Price, p.IsHidden,
                variantsByProduct.GetValueOrDefault(p.Id) ?? []))
            .ToList();
    }

    // ---- Truy vấn cho API ----

    /// <summary>
    /// Lấy danh sách sản phẩm có phân trang theo phạm vi quyền xem (<paramref name="scope"/>).
    /// Hỗ trợ lọc theo từ khóa tên sản phẩm, lọc theo shop (<c>query.SellerId</c>) và lọc theo nhánh danh mục
    /// (bao gồm toàn bộ danh mục con cháu nhờ mẫu Composite <see cref="CategoryNode.CategoryIds"/>).
    /// </summary>
    public async Task<PageDto<ProductResponse>> ListAsync(
        ProductListQuery query, ProductScope scope, Guid? sellerId, CancellationToken ct = default)
    {
        var products = db.Set<Product>().AsNoTracking().AsQueryable();

        // Áp dụng phạm vi dữ liệu theo vai trò người gọi:
        if (scope == ProductScope.Public) products = products.Where(p => !p.IsHidden);
        if (scope == ProductScope.Seller) products = products.Where(p => p.SellerId == sellerId);
        else if (query.SellerId is { } filterSellerId) products = products.Where(p => p.SellerId == filterSellerId);

        // Lọc từ khóa không phân biệt hoa thường theo tên sản phẩm.
        if (!string.IsNullOrWhiteSpace(query.Keyword))
        {
            var kw = query.Keyword.Trim().ToLower();
            products = products.Where(p => p.Name.ToLower().Contains(kw));
        }

        // Lọc theo danh mục: dựng cây Composite, tìm nút danh mục được chọn và lấy toàn bộ Id nhánh con.
        if (query.CategoryId is { } categoryId)
        {
            var ids = (await LoadTreeAsync(ct)).Select(r => r.Find(categoryId)).FirstOrDefault(n => n is not null)?.CategoryIds();
            if (ids is null) return new PageDto<ProductResponse>([], query, 0);
            products = products.Where(p => ids.Contains(p.CategoryId));
        }

        // Sắp xếp mới nhất trước (kèm ThenBy Id để thứ tự phân trang luôn ổn định khi trùng CreatedAt).
        var page = await products.OrderByDescending(p => p.CreatedAt).ThenBy(p => p.Id).ToPageAsync(query, ct);
        return await ToResponsesAsync(page, ct);
    }

    /// <summary>
    /// Lấy chi tiết 1 sản phẩm theo phạm vi quyền xem, kèm tồn kho thực tế từ Inventory, danh sách biến thể SKU
    /// và thông tin gian hàng (<see cref="ProductShopResponse"/>). Sản phẩm bị ẩn hoặc không thuộc quyền xem đều trả 404.
    /// </summary>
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
        var response = (await ToResponsesAsync([product!], ct))[0];
        var shop = await TryLoadShopAsync(product!.SellerId, ct);
        return response with { Shop = shop };
    }

    /// <summary>Lấy thông tin công khai của 1 shop theo SellerId; ném 404 nếu shop không tồn tại.</summary>
    public async Task<ProductShopResponse> GetShopAsync(Guid sellerId, CancellationToken ct = default)
        => await TryLoadShopAsync(sellerId, ct) ?? throw ApiException.NotFound("shop");

    /// <summary>Đọc hồ sơ người bán từ Identity và đếm số sản phẩm đang hiển thị của shop.</summary>
    private async Task<ProductShopResponse?> TryLoadShopAsync(Guid sellerId, CancellationToken ct)
    {
        var shopProfile = await sellerProfiles.GetShopAsync(sellerId, ct);
        if (shopProfile is null) return null;

        var productCount = await db.Set<Product>().AsNoTracking()
            .CountAsync(p => p.SellerId == sellerId && !p.IsHidden, ct);

        return new ProductShopResponse(
            shopProfile.SellerId,
            shopProfile.Name,
            productCount,
            shopProfile.JoinedAt);
    }

    // ---- Seller ----

    /// <summary>
    /// Tạo mới sản phẩm (hỗ trợ cả sản phẩm đơn lẫn sản phẩm nhiều biến thể SKU).
    /// Quy trình:
    /// 1. Kiểm tra URL ảnh tin cậy, danh mục tồn tại và quy tắc biến thể (tối đa 2 nhóm x 10 giá trị).
    /// 2. Khởi tạo Product + danh sách ProductVariant; phát <see cref="ProductCreatedEvent"/> (kèm tồn kho ban đầu) cho Inventory.
    /// 3. Lưu DB rồi dựng thẳng <see cref="ProductResponse"/> từ dữ liệu trong RAM để bỏ 4 lượt query DB thừa.
    /// </summary>
    public async Task<ProductResponse> CreateAsync(Guid sellerId, ProductRequest r, CancellationToken ct = default)
    {
        imageValidator.ValidateImageUrls(r.ImageUrl, r.ImageUrls);
        var (categoryId, categoryName) = await RequireCategoryAsync(r.CategoryId, ct);
        var normalizedVariants = variantValidator.Validate(r.Variants, r.Price);

        // Sinh trước productId và danh sách biến thể kèm tồn kho khởi tạo cho từng SKU.
        var productId = Guid.NewGuid();
        var variantEntities = new List<ProductVariant>(normalizedVariants.Count);
        var variantStocks = new List<InitialVariantStock>(normalizedVariants.Count);
        for (var i = 0; i < normalizedVariants.Count; i++)
        {
            var v = normalizedVariants[i];
            var entity = ProductVariant.Create(productId, v.Sku, v.Price, v.Attributes, i, v.ImageUrl);
            variantEntities.Add(entity);
            variantStocks.Add(new InitialVariantStock(entity.Id, v.InitialStock));
        }

        // Nếu sản phẩm có biến thể thì tồn kho cấp sản phẩm đơn = 0 (tồn thật nằm trên từng biến thể trong Inventory).
        var product = Product.Create(
            sellerId,
            categoryId,
            r.Name!,
            r.Description,
            r.Price,
            r.ImageUrl,
            variantEntities.Count > 0 ? 0 : r.Stock,
            r.ImageUrls,
            id: productId,
            variantStocks: variantStocks.Count > 0 ? variantStocks : null);

        db.Set<Product>().Add(product);
        if (variantEntities.Count > 0) db.Set<ProductVariant>().AddRange(variantEntities);

        await db.SaveChangesAsync(ct);

        // Dựng trực tiếp ProductResponse từ dữ liệu vừa lưu trong bộ nhớ (bỏ 4 query DB thừa).
        var variantResponses = new List<ProductVariantResponse>(variantEntities.Count);
        for (var i = 0; i < variantEntities.Count; i++)
        {
            var ve = variantEntities[i];
            variantResponses.Add(new ProductVariantResponse(
                ve.Id, ve.Sku, ve.Price, variantStocks[i].InitialStock, ve.Attributes, ve.ImageUrl));
        }

        var totalStock = variantResponses.Count > 0
            ? variantResponses.Sum(v => v.Stock)
            : r.Stock;

        return new ProductResponse(
            product.Id, product.SellerId, product.CategoryId, categoryName, product.Name, product.Description,
            product.Price, product.ImageUrl, product.ImageUrls, variantResponses, product.IsHidden, totalStock, product.CreatedAt);
    }

    /// <summary>
    /// Cập nhật thông tin, album ảnh và danh sách biến thể của sản phẩm thuộc quyền sở hữu của Seller.
    /// Quy tắc Single Source of Truth cho tồn kho:
    /// - Biến thể cũ chỉ cập nhật metadata (SKU/giá/ảnh/thuộc tính), KHÔNG ghi đè tồn kho thật trong Inventory.
    /// - Biến thể mới thêm và biến thể bị gỡ được gom vào duy nhất 1 <see cref="ProductVariantsSyncedEvent"/>.
    /// - Sau khi commit DB thành công, tự động dọn các file ảnh cục bộ cũ không còn được tham chiếu (ảnh mồ côi).
    /// </summary>
    public async Task<ProductResponse> UpdateAsync(Guid sellerId, Guid id, ProductRequest r, CancellationToken ct = default)
    {
        imageValidator.ValidateImageUrls(r.ImageUrl, r.ImageUrls);
        var product = await FindOwnedAsync(sellerId, id, ct);
        var (categoryId, categoryName) = await RequireCategoryAsync(r.CategoryId, ct);
        var incoming = variantValidator.Validate(r.Variants, r.Price);

        var existingVariants = await db.Set<ProductVariant>()
            .Where(v => v.ProductId == product.Id)
            .OrderBy(v => v.SortOrder)
            .ToListAsync(ct);
        // Chụp lại danh sách toàn bộ URL ảnh trước khi sửa (cả ảnh sản phẩm và ảnh riêng của từng SKU) để dọn ảnh thừa sau khi lưu.
        var previousImages = product.ImageUrls
            .Concat(existingVariants.Select(v => v.ImageUrl).OfType<string>().Where(u => !string.IsNullOrWhiteSpace(u)))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        product.Update(categoryId, r.Name!, r.Description, r.Price, r.ImageUrl, r.ImageUrls);

        List<ProductVariant> activeVariants;
        // Ngữ nghĩa rõ ràng:
        // - r.Variants == null: giữ nguyên danh sách biến thể hiện tại.
        // - r.Variants == [] : gỡ bỏ toàn bộ biến thể và dọn dòng tồn kho biến thể tương ứng.
        // - Biến thể đã có: chỉ cập nhật metadata/giá/ảnh, KHÔNG BAO GIỜ ghi đè tồn kho thật trong Inventory.
        //   Seller muốn chỉnh tồn kho biến thể cũ phải đi qua PUT /products/{id}/stock (hoặc /stock/batch).
        if (r.Variants is not null)
        {
            var existingById = existingVariants.ToDictionary(v => v.Id);
            var keptIds = new HashSet<Guid>();
            var addedVariants = new List<InitialVariantStock>();
            activeVariants = new List<ProductVariant>(incoming.Count);

            for (var i = 0; i < incoming.Count; i++)
            {
                var v = incoming[i];
                if (v.Id is { } vid && existingById.TryGetValue(vid, out var match))
                {
                    match.Update(v.Sku, v.Price, v.Attributes, i, v.ImageUrl);
                    keptIds.Add(vid);
                    activeVariants.Add(match);
                }
                else
                {
                    var created = ProductVariant.Create(product.Id, v.Sku, v.Price, v.Attributes, i, v.ImageUrl);
                    db.Set<ProductVariant>().Add(created);
                    addedVariants.Add(new InitialVariantStock(created.Id, v.InitialStock));
                    activeVariants.Add(created);
                }
            }

            var removedVariantIds = new List<Guid>();
            foreach (var old in existingVariants.Where(v => !keptIds.Contains(v.Id)))
            {
                db.Set<ProductVariant>().Remove(old);
                removedVariantIds.Add(old.Id);
            }

            // Gom toàn bộ biến thể thêm/xóa vào 1 bulk event duy nhất.
            product.NotifyVariantsSynced(addedVariants, removedVariantIds);
        }
        else
        {
            activeVariants = existingVariants;
        }

        await db.SaveChangesAsync(ct);

        // Chỉ xóa file ảnh cục bộ sau khi DB đã commit thành công để tránh mất ảnh nếu SaveChanges lỗi.
        var activeVariantImages = activeVariants
            .Select(v => v.ImageUrl)
            .OfType<string>()
            .Where(u => !string.IsNullOrWhiteSpace(u));
        var currentImages = new HashSet<string>(
            product.ImageUrls.Concat(activeVariantImages), StringComparer.OrdinalIgnoreCase);
        var removedImages = previousImages.Where(u => !currentImages.Contains(u)).ToArray();
        if (removedImages.Length > 0)
            await imageStorage.DeleteLocalImagesAsync(removedImages, ct);

        // Đã có sẵn categoryName và activeVariants trong bộ nhớ -> chỉ đọc đúng 1 query tồn kho tương ứng.
        if (activeVariants.Count > 0)
        {
            var variantStocks = await stock.GetVariantStockAsync(activeVariants.Select(v => v.Id), ct);
            var variantResponses = activeVariants
                .Select(v => new ProductVariantResponse(
                    v.Id, v.Sku, v.Price, variantStocks.GetValueOrDefault(v.Id), v.Attributes, v.ImageUrl))
                .ToList();
            return new ProductResponse(
                product.Id, product.SellerId, product.CategoryId, categoryName, product.Name, product.Description,
                product.Price, product.ImageUrl, product.ImageUrls, variantResponses, product.IsHidden,
                variantResponses.Sum(v => v.Stock), product.CreatedAt);
        }

        var baseStocks = await stock.GetStockAsync([product.Id], ct);
        return new ProductResponse(
            product.Id, product.SellerId, product.CategoryId, categoryName, product.Name, product.Description,
            product.Price, product.ImageUrl, product.ImageUrls, [], product.IsHidden,
            baseStocks.GetValueOrDefault(product.Id), product.CreatedAt);
    }

    /// <summary>Xóa sản phẩm nếu thuộc quyền sở hữu của Seller hiện tại.</summary>
    public async Task DeleteOwnedAsync(Guid sellerId, Guid id, CancellationToken ct = default)
        => await DeleteAsync(await FindOwnedAsync(sellerId, id, ct), ct);

    // ---- Admin ----

    /// <summary>Admin xóa bất kỳ sản phẩm nào theo Id (không cần kiểm tra SellerId).</summary>
    public async Task DeleteAsAdminAsync(Guid id, CancellationToken ct = default)
        => await DeleteAsync(await db.Set<Product>().FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw ApiException.NotFound("product"), ct);

    /// <summary>Admin ẩn hoặc hiện lại một sản phẩm khỏi gian hàng công khai.</summary>
    public async Task SetHiddenAsync(Guid id, bool hidden, CancellationToken ct = default)
    {
        var product = await db.Set<Product>().FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw ApiException.NotFound("product");
        product.SetHidden(hidden);
        await db.SaveChangesAsync(ct);
    }

    // ---- Danh mục (Composite) ----

    /// <summary>Dựng cây danh mục (Composite) kèm số sản phẩm mỗi nhánh, có thể lọc theo SellerId của 1 shop.</summary>
    public async Task<IReadOnlyList<CategoryResponse>> CategoryTreeAsync(Guid? sellerId = null, CancellationToken ct = default)
        => (await LoadTreeAsync(ct, sellerId)).Select(r => r.ToResponse()).ToList();

    /// <summary>Tạo mới danh mục (kiểm tra danh mục cha tồn tại nếu có ParentId).</summary>
    public async Task<CategoryResponse> CreateCategoryAsync(CategoryRequest r, CancellationToken ct = default)
    {
        if (r.ParentId is { } parentId && !await db.Set<Category>().AnyAsync(c => c.Id == parentId, ct))
            throw ApiException.NotFound("category");
        var category = Category.Create(r.Name!, r.ParentId);
        db.Set<Category>().Add(category);
        await db.SaveChangesAsync(ct);
        return new CategoryResponse(category.Id, category.ParentId, category.Name, 0, []);
    }

    /// <summary>Xóa danh mục; trả 409 Conflict nếu danh mục còn danh mục con hoặc còn sản phẩm thuộc về nó.</summary>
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

    /// <summary>Đọc toàn bộ danh mục + sản phẩm đang hiển thị từ DB rồi dựng thành rừng Composite (CategoryNode).</summary>
    private async Task<IReadOnlyList<CategoryNode>> LoadTreeAsync(CancellationToken ct, Guid? sellerId = null)
    {
        var categories = await db.Set<Category>().AsNoTracking().ToListAsync(ct);
        var productQuery = db.Set<Product>().AsNoTracking().Where(p => !p.IsHidden);
        if (sellerId is { } filterSellerId)
            productQuery = productQuery.Where(p => p.SellerId == filterSellerId);

        var products = await productQuery
            .Select(p => new { p.Id, p.CategoryId }).ToListAsync(ct);
        return CategoryNode.BuildForest(categories, products.Select(p => (p.Id, p.CategoryId)));
    }

    /// <summary>Kiểm tra CategoryId bắt buộc và tồn tại trong DB, trả luôn cặp (Id, Name) để tránh query lại lần 2.</summary>
    private async Task<(Guid Id, string Name)> RequireCategoryAsync(Guid? categoryId, CancellationToken ct)
    {
        if (categoryId is not { } id || id == Guid.Empty)
            throw ApiException.FieldError("categoryId", MessageCodes.Required, "category");

        var category = await db.Set<Category>().AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new { c.Id, c.Name })
            .FirstOrDefaultAsync(ct);
        if (category is null)
            throw ApiException.FieldError("categoryId", MessageCodes.EnterCorrect, "category");

        return (category.Id, category.Name);
    }

    /// <summary>Tìm sản phẩm theo Id và xác nhận thuộc về đúng SellerId (trả 404 nếu của người khác để tránh lộ ID).</summary>
    private async Task<Product> FindOwnedAsync(Guid sellerId, Guid id, CancellationToken ct)
    {
        var product = await db.Set<Product>().FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw ApiException.NotFound("product");
        // Sản phẩm của người khác: giả vờ không tồn tại (không lộ sự tồn tại).
        if (product.SellerId != sellerId) throw ApiException.NotFound("product");
        return product;
    }

    /// <summary>Xóa sản phẩm + biến thể trong DB, phát ProductDeletedEvent (dọn tồn kho) và xóa các file ảnh cục bộ mồ côi.</summary>
    private async Task DeleteAsync(Product product, CancellationToken ct)
    {
        var variants = await db.Set<ProductVariant>().Where(v => v.ProductId == product.Id).ToListAsync(ct);
        var imagesToDelete = product.ImageUrls
            .Concat(variants.Select(v => v.ImageUrl).OfType<string>().Where(u => !string.IsNullOrWhiteSpace(u)))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        product.MarkDeleted();
        if (variants.Count > 0) db.Set<ProductVariant>().RemoveRange(variants);
        db.Set<Product>().Remove(product);
        await db.SaveChangesAsync(ct);

        if (imagesToDelete.Count > 0)
            await imageStorage.DeleteLocalImagesAsync(imagesToDelete, ct);
    }

    /// <summary>Chuyển một trang PageDto&lt;Product&gt; sang PageDto&lt;ProductResponse&gt; kèm tên danh mục, biến thể và tồn kho sống.</summary>
    private async Task<PageDto<ProductResponse>> ToResponsesAsync(PageDto<Product> page, CancellationToken ct)
    {
        var items = await ToResponsesAsync(page.Data, ct);
        return new PageDto<ProductResponse>(items, new PageOptions { Page = page.Page, Take = page.Take }, page.TotalItem);
    }

    /// <summary>Ghép danh sách Product với biến thể, tồn kho đọc từ IStockReader và tên danh mục thành ProductResponse (tránh N+1).</summary>
    private async Task<IReadOnlyList<ProductResponse>> ToResponsesAsync(IReadOnlyList<Product> products, CancellationToken ct)
    {
        if (products.Count == 0) return [];

        var productIds = products.Select(p => p.Id).ToArray();
        var rawVariants = await db.Set<ProductVariant>().AsNoTracking()
            .Where(v => productIds.Contains(v.ProductId))
            .OrderBy(v => v.SortOrder)
            .ToListAsync(ct);

        var productsWithVariants = rawVariants.Select(v => v.ProductId).ToHashSet();
        var simpleProductIds = productIds.Where(id => !productsWithVariants.Contains(id)).ToArray();

        // Chỉ query tồn kho cấp sản phẩm cho sản phẩm KHÔNG có biến thể, và tồn kho biến thể khi thực sự có biến thể.
        var productStocks = simpleProductIds.Length > 0
            ? await stock.GetStockAsync(simpleProductIds, ct)
            : new Dictionary<Guid, int>();

        var variantStocks = rawVariants.Count > 0
            ? await stock.GetVariantStockAsync(rawVariants.Select(v => v.Id), ct)
            : new Dictionary<Guid, int>();

        var variantsByProduct = rawVariants
            .GroupBy(v => v.ProductId)
            .ToDictionary(
                g => g.Key,
                g => (IReadOnlyList<ProductVariantResponse>)g
                    .Select(v => new ProductVariantResponse(
                        v.Id, v.Sku, v.Price, variantStocks.GetValueOrDefault(v.Id), v.Attributes, v.ImageUrl))
                    .ToList());

        var categoryIds = products.Select(p => p.CategoryId).Distinct().ToArray();
        var names = await db.Set<Category>().AsNoTracking().Where(c => categoryIds.Contains(c.Id))
            .ToDictionaryAsync(c => c.Id, c => c.Name, ct);

        return products.Select(p =>
        {
            var variants = variantsByProduct.GetValueOrDefault(p.Id) ?? [];
            var totalStock = variants.Count > 0 ? variants.Sum(v => v.Stock) : productStocks.GetValueOrDefault(p.Id);
            return new ProductResponse(
                p.Id, p.SellerId, p.CategoryId, names.GetValueOrDefault(p.CategoryId), p.Name, p.Description,
                p.Price, p.ImageUrl, p.ImageUrls, variants, p.IsHidden, totalStock, p.CreatedAt);
        }).ToList();
    }
}
