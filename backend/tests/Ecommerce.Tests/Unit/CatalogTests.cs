using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Ecommerce.Api.Modules.Catalog.Composite;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Catalog.Entities;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Inventory.Services;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Ecommerce.Tests.Unit;

/// <summary>Catalog + Inventory qua API thật (DB trong bộ nhớ). Tồn kho thật được test riêng ở StockServiceTests.</summary>
public class CatalogTests : IDisposable
{
    private const string Password = "Abcdef1!";
    private readonly WebApplicationFactory<Program> _factory;

    public CatalogTests()
    {
        // Dùng StockService thật (nhánh InMemory) để kiểm tra luồng event tạo/xóa dòng tồn kho.
        _factory = TestHost.Create(s =>
        {
            s.RemoveAll<IInventoryService>();
            s.AddScoped<StockService>();
            s.AddScoped<IInventoryService>(sp => sp.GetRequiredService<StockService>());
        });
    }

    public void Dispose() => _factory.Dispose();

    // ---------- helpers ----------
    private static async Task<JsonElement> Json(HttpResponseMessage r) => await r.Content.ReadFromJsonAsync<JsonElement>();
    private static JsonElement Data(JsonElement body) => body.GetProperty("data");

    private async Task<HttpClient> Admin()
    {
        var c = _factory.CreateClient();
        var r = await c.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" });
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return c;
    }

    private async Task<(HttpClient Client, Guid Id)> Seller()
    {
        var c = _factory.CreateClient();
        var email = $"s{Guid.NewGuid():N}@test.com";
        var r = await c.PostAsJsonAsync("/auth/register",
            new { name = "Người bán", email, password = Password, confirmPassword = Password, role = "Seller" });
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        var id = Guid.Parse(Data(await Json(r)).GetProperty("user").GetProperty("id").GetString()!);
        return (c, id);
    }

    private async Task<HttpClient> Customer()
    {
        var c = _factory.CreateClient();
        var r = await c.PostAsJsonAsync("/auth/register", new
        {
            name = "Khách", email = $"c{Guid.NewGuid():N}@test.com", password = Password, confirmPassword = Password,
        });
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return c;
    }

    private async Task<Guid> NewCategory(string name, Guid? parentId = null)
    {
        using var admin = await Admin();
        var r = await admin.PostAsJsonAsync("/admin/categories", new { name, parentId });
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return Guid.Parse(Data(await Json(r)).GetProperty("id").GetString()!);
    }

    private static object Product(Guid categoryId, string name = "Điện thoại A", decimal price = 1000, int stock = 5)
        => new { name, description = "Mô tả", price, categoryId, stock };

    private static async Task<Guid> NewProduct(HttpClient seller, Guid categoryId, string name = "Điện thoại A", int stock = 5)
    {
        var r = await seller.PostAsJsonAsync("/seller/products", Product(categoryId, name, 1000, stock));
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return Guid.Parse(Data(await Json(r)).GetProperty("id").GetString()!);
    }

    // ---------- tạo sản phẩm + tồn kho (Observer) ----------
    [Fact]
    public async Task Seller_creates_a_product_with_initial_stock_visible_to_everyone()
    {
        var cat = await NewCategory("Điện thoại");
        var (seller, sellerId) = await Seller();
        var id = await NewProduct(seller, cat, "iPhone Test", stock: 7);

        using var anon = _factory.CreateClient();
        var detail = Data(await Json(await anon.GetAsync($"/products/{id}")));
        Assert.Equal("iPhone Test", detail.GetProperty("name").GetString());
        Assert.Equal(7, detail.GetProperty("stock").GetInt32());   // dòng tồn kho tạo bởi event ProductCreated
        Assert.Equal(sellerId.ToString(), detail.GetProperty("sellerId").GetString());
        Assert.Equal("Điện thoại", detail.GetProperty("categoryName").GetString());
    }

    [Fact]
    public async Task Product_form_errors_are_422_per_field()
    {
        var (seller, _) = await Seller();
        var r = await seller.PostAsJsonAsync("/seller/products", new { name = "", price = 0, stock = -1 });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        var m = (await Json(r)).GetProperty("message");
        foreach (var field in new[] { "name", "description", "price", "categoryId", "stock" })
            Assert.True(m.TryGetProperty(field, out _), $"thiếu lỗi cho {field}: {m}");
    }

    [Fact]
    public async Task Unknown_category_is_a_field_error()
    {
        var (seller, _) = await Seller();
        var r = await seller.PostAsJsonAsync("/seller/products", Product(Guid.NewGuid()));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        Assert.True((await Json(r)).GetProperty("message").TryGetProperty("categoryId", out _));
    }

    // ---------- phân quyền ----------
    [Fact]
    public async Task Seller_routes_require_the_Seller_role()
    {
        var cat = await NewCategory("Phân quyền");
        using var anon = _factory.CreateClient();
        Assert.Equal(HttpStatusCode.Unauthorized, (await anon.PostAsJsonAsync("/seller/products", Product(cat))).StatusCode);

        using var customer = await Customer();
        Assert.Equal(HttpStatusCode.Forbidden, (await customer.PostAsJsonAsync("/seller/products", Product(cat))).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await customer.GetAsync("/admin/products")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await customer.PostAsJsonAsync("/admin/categories", new { name = "x1" })).StatusCode);
    }

    [Fact]
    public async Task Seller_cannot_modify_or_delete_another_sellers_product()
    {
        var cat = await NewCategory("Quyền sở hữu");
        var (owner, _) = await Seller();
        var (other, _) = await Seller();
        var id = await NewProduct(owner, cat);

        Assert.Equal(HttpStatusCode.NotFound, (await other.PutAsJsonAsync($"/seller/products/{id}", Product(cat, "Bị sửa"))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.DeleteAsync($"/seller/products/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.GetAsync($"/seller/products/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound,
            (await other.PutAsJsonAsync($"/products/{id}/stock", new { quantity = 999 })).StatusCode);

        // Chủ sở hữu vẫn thao tác được
        var upd = await owner.PutAsJsonAsync($"/seller/products/{id}", Product(cat, "Đã sửa", 2000));
        Assert.Equal(HttpStatusCode.OK, upd.StatusCode);
        Assert.Equal("Đã sửa", Data(await Json(upd)).GetProperty("name").GetString());
    }

    [Fact]
    public async Task Seller_lists_only_their_own_products()
    {
        var cat = await NewCategory("Danh sách riêng");
        var (a, _) = await Seller();
        var (b, _) = await Seller();
        await NewProduct(a, cat, "Của A");
        await NewProduct(b, cat, "Của B");

        var list = Data(await Json(await a.GetAsync("/seller/products")));
        var names = list.GetProperty("data").EnumerateArray().Select(x => x.GetProperty("name").GetString()).ToArray();
        Assert.Equal("Của A", Assert.Single(names));
    }

    // ---------- tìm kiếm, danh mục (Composite), phân trang ----------
    [Fact]
    public async Task Search_filters_by_keyword_and_pages_with_the_shared_contract()
    {
        var cat = await NewCategory("Tìm kiếm");
        var (seller, _) = await Seller();
        var tag = Guid.NewGuid().ToString("N")[..8];
        for (var i = 1; i <= 3; i++) await NewProduct(seller, cat, $"Laptop {tag} {i}");
        await NewProduct(seller, cat, $"Chuột {tag}");

        using var anon = _factory.CreateClient();
        var all = Data(await Json(await anon.GetAsync($"/products?keyword={tag.ToUpperInvariant()}")));
        Assert.Equal(4, all.GetProperty("totalItem").GetInt32());   // không phân biệt hoa thường

        var page = Data(await Json(await anon.GetAsync($"/products?keyword=laptop {tag}&take=2&page=2")));
        Assert.Equal(3, page.GetProperty("totalItem").GetInt32());
        Assert.Equal(2, page.GetProperty("totalPage").GetInt32());
        Assert.Equal(1, page.GetProperty("pageRows").GetInt32());
        Assert.False(page.GetProperty("hasNextPage").GetBoolean());

        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await anon.GetAsync("/products?take=999")).StatusCode);
    }

    [Fact]
    public async Task Category_filter_includes_subcategories_and_tree_counts_the_whole_branch()
    {
        var root = await NewCategory("Điện tử " + Guid.NewGuid().ToString("N")[..6]);
        var phones = await NewCategory("Điện thoại con", root);
        var laptops = await NewCategory("Laptop con", root);
        var (seller, _) = await Seller();
        await NewProduct(seller, phones, "P1");
        await NewProduct(seller, phones, "P2");
        await NewProduct(seller, laptops, "L1");

        using var anon = _factory.CreateClient();
        var byRoot = Data(await Json(await anon.GetAsync($"/products?categoryId={root}")));
        Assert.Equal(3, byRoot.GetProperty("totalItem").GetInt32());   // gồm cả sản phẩm của danh mục con
        var byPhones = Data(await Json(await anon.GetAsync($"/products?categoryId={phones}")));
        Assert.Equal(2, byPhones.GetProperty("totalItem").GetInt32());

        var tree = Data(await Json(await anon.GetAsync("/categories"))).EnumerateArray()
            .Single(n => n.GetProperty("id").GetString() == root.ToString());
        Assert.Equal(3, tree.GetProperty("productCount").GetInt32());
        Assert.Equal(2, tree.GetProperty("children").GetArrayLength());
    }

    [Fact]
    public async Task Category_cannot_be_deleted_while_it_has_products_or_children()
    {
        var root = await NewCategory("Cha " + Guid.NewGuid().ToString("N")[..6]);
        var child = await NewCategory("Con", root);
        var (seller, _) = await Seller();
        await NewProduct(seller, child);

        using var admin = await Admin();
        Assert.Equal(HttpStatusCode.Conflict, (await admin.DeleteAsync($"/admin/categories/{root}")).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await admin.DeleteAsync($"/admin/categories/{child}")).StatusCode);
        var empty = await NewCategory("Trống");
        Assert.Equal(HttpStatusCode.OK, (await admin.DeleteAsync($"/admin/categories/{empty}")).StatusCode);
    }

    // ---------- Admin: ẩn / xóa ----------
    [Fact]
    public async Task Admin_can_hide_and_unhide_and_hidden_products_leave_the_public_catalog()
    {
        var cat = await NewCategory("Ẩn hiện");
        var (seller, _) = await Seller();
        var id = await NewProduct(seller, cat, "Hàng vi phạm");
        using var admin = await Admin();
        using var anon = _factory.CreateClient();

        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsync($"/admin/products/{id}/hide", null)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await anon.GetAsync($"/products/{id}")).StatusCode);
        var publicList = Data(await Json(await anon.GetAsync($"/products?categoryId={cat}")));
        Assert.Equal(0, publicList.GetProperty("totalItem").GetInt32());
        // Admin và seller chủ sở hữu vẫn thấy, kèm cờ isHidden
        var adminList = Data(await Json(await admin.GetAsync($"/admin/products?categoryId={cat}")));
        Assert.Equal(1, adminList.GetProperty("totalItem").GetInt32());
        Assert.True(Data(await Json(await seller.GetAsync($"/seller/products/{id}"))).GetProperty("isHidden").GetBoolean());

        // Module khác (Cart/Ordering) thấy cờ ẩn qua hợp đồng để từ chối đặt hàng
        await using (var scope = _factory.Services.CreateAsyncScope())
            Assert.True((await scope.ServiceProvider.GetRequiredService<ICatalogService>().GetProductAsync(id))!.IsHidden);

        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsync($"/admin/products/{id}/unhide", null)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await anon.GetAsync($"/products/{id}")).StatusCode);
    }

    [Fact]
    public async Task Deleting_a_product_removes_it_and_its_stock_row()
    {
        var cat = await NewCategory("Xóa");
        var (seller, _) = await Seller();
        var id = await NewProduct(seller, cat, stock: 3);

        Assert.Equal(HttpStatusCode.OK, (await seller.DeleteAsync($"/seller/products/{id}")).StatusCode);
        using var anon = _factory.CreateClient();
        Assert.Equal(HttpStatusCode.NotFound, (await anon.GetAsync($"/products/{id}")).StatusCode);

        await using var scope = _factory.Services.CreateAsyncScope();
        Assert.Null(await scope.ServiceProvider.GetRequiredService<ICatalogService>().GetProductAsync(id));
        Assert.Empty(await scope.ServiceProvider.GetRequiredService<IStockReader>().GetStockAsync([id]));   // event ProductDeleted
    }

    [Fact]
    public async Task Admin_can_delete_any_product()
    {
        var cat = await NewCategory("Admin xóa");
        var (seller, _) = await Seller();
        var id = await NewProduct(seller, cat);
        using var admin = await Admin();
        Assert.Equal(HttpStatusCode.OK, (await admin.DeleteAsync($"/admin/products/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await admin.DeleteAsync($"/admin/products/{id}")).StatusCode);
    }

    // ---------- chỉnh tồn kho ----------
    [Fact]
    public async Task Owner_adjusts_stock_and_invalid_quantity_is_422()
    {
        var cat = await NewCategory("Tồn kho");
        var (seller, _) = await Seller();
        var id = await NewProduct(seller, cat, stock: 1);

        Assert.Equal(HttpStatusCode.OK, (await seller.PutAsJsonAsync($"/products/{id}/stock", new { quantity = 42 })).StatusCode);
        Assert.Equal(42, Data(await Json(await seller.GetAsync($"/seller/products/{id}"))).GetProperty("stock").GetInt32());
        Assert.Equal(HttpStatusCode.UnprocessableEntity,
            (await seller.PutAsJsonAsync($"/products/{id}/stock", new { quantity = -1 })).StatusCode);

        using var customer = await Customer();
        Assert.Equal(HttpStatusCode.Forbidden, (await customer.PutAsJsonAsync($"/products/{id}/stock", new { quantity = 5 })).StatusCode);
    }

    // ---------- biến thể / tùy chọn sản phẩm ----------
    [Fact]
    public async Task Seller_creates_and_updates_product_with_variants_and_syncs_price_and_stock()
    {
        var cat = await NewCategory("Biến thể");
        var (seller, _) = await Seller();

        // 2 nhóm tùy chọn (Size: M, L x Màu: Đen, Đỏ) -> 4 SKU; biến thể bỏ trống price sẽ kế thừa giá sản phẩm (199000).
        var createRes = await seller.PostAsJsonAsync("/seller/products", new
        {
            name = "Áo khoác biến thể",
            description = "Mô tả áo khoác có 2 nhóm tùy chọn",
            price = 199000m,
            categoryId = cat,
            stock = 0,
            variants = new object[]
            {
                new { sku = "AO-M-DEN", price = (decimal?)null, stock = 3, attributes = new Dictionary<string, string> { ["Size"] = "M", ["Màu"] = "Đen" } },
                new { sku = "AO-M-DO", price = (decimal?)210000m, stock = 2, attributes = new Dictionary<string, string> { ["Size"] = "M", ["Màu"] = "Đỏ" } },
                new { sku = "AO-L-DEN", price = (decimal?)220000m, stock = 0, attributes = new Dictionary<string, string> { ["Size"] = "L", ["Màu"] = "Đen" } },
                new { sku = "AO-L-DO", price = (decimal?)null, stock = 5, attributes = new Dictionary<string, string> { ["Size"] = "L", ["Màu"] = "Đỏ" } },
            },
        });
        Assert.Equal(HttpStatusCode.OK, createRes.StatusCode);
        var created = Data(await Json(createRes));
        var id = Guid.Parse(created.GetProperty("id").GetString()!);
        var v1Id = Guid.Parse(created.GetProperty("variants")[0].GetProperty("id").GetString()!);

        Assert.Equal(199000m, created.GetProperty("price").GetDecimal());
        Assert.Equal(10, created.GetProperty("stock").GetInt32());
        Assert.Equal(4, created.GetProperty("variants").GetArrayLength());
        Assert.Equal("AO-M-DEN", created.GetProperty("variants")[0].GetProperty("sku").GetString());
        Assert.Equal(199000m, created.GetProperty("variants")[0].GetProperty("price").GetDecimal()); // kế thừa giá gốc

        // Cập nhật biến thể -> đồng bộ tổng tồn kho sang Inventory (7 + 4 = 11)
        var updRes = await seller.PutAsJsonAsync($"/seller/products/{id}", new
        {
            name = "Áo khoác biến thể",
            description = "Mô tả đã cập nhật",
            price = 180000m,
            categoryId = cat,
            stock = 0,
            variants = new object[]
            {
                new { id = v1Id, sku = "AO-M-DEN-V2", price = 210000m, stock = 7, attributes = new Dictionary<string, string> { ["Size"] = "M", ["Màu"] = "Đen" } },
                new { sku = "AO-S-XANH", price = (decimal?)null, stock = 4, attributes = new Dictionary<string, string> { ["Size"] = "S", ["Màu"] = "Xanh" } },
            },
        });
        Assert.Equal(HttpStatusCode.OK, updRes.StatusCode);
        var updated = Data(await Json(updRes));
        Assert.Equal(11, updated.GetProperty("stock").GetInt32());
        Assert.Equal("AO-M-DEN-V2", updated.GetProperty("variants")[0].GetProperty("sku").GetString());
        Assert.Equal(180000m, updated.GetProperty("variants")[1].GetProperty("price").GetDecimal());

        await using var scope = _factory.Services.CreateAsyncScope();
        var inv = await scope.ServiceProvider.GetRequiredService<IStockReader>().GetStockAsync([id]);
        Assert.Equal(11, inv[id]);
    }

    [Fact]
    public async Task Product_variants_enforce_max_2_option_groups_10_values_and_no_duplicates()
    {
        var cat = await NewCategory("Validate biến thể");
        var (seller, _) = await Seller();

        // Quá 10 giá trị trong 1 nhóm tùy chọn -> 422
        var eleven = Enumerable.Range(1, 11)
            .Select(i => new { price = 10000m * i, stock = i, attributes = new Dictionary<string, string> { ["Size"] = $"S{i}" } })
            .ToArray();
        var tooManyValues = await seller.PostAsJsonAsync("/seller/products", new
        {
            name = "Quá 10 giá trị",
            description = "Mô tả",
            price = 10000,
            categoryId = cat,
            variants = eleven,
        });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, tooManyValues.StatusCode);

        // Quá 2 nhóm tùy chọn (Size + Màu + Chất liệu) -> 422
        var threeGroups = await seller.PostAsJsonAsync("/seller/products", new
        {
            name = "Quá 2 nhóm",
            description = "Mô tả",
            price = 10000,
            categoryId = cat,
            variants = new[]
            {
                new { price = 10000m, stock = 2, attributes = new Dictionary<string, string> { ["Size"] = "M", ["Màu"] = "Đỏ", ["Chất liệu"] = "Cotton" } },
            },
        });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, threeGroups.StatusCode);

        // Trùng thuộc tính -> 422
        var dup = await seller.PostAsJsonAsync("/seller/products", new
        {
            name = "Trùng tùy chọn",
            description = "Mô tả",
            price = 10000,
            categoryId = cat,
            variants = new[]
            {
                new { price = 10000m, stock = 2, attributes = new Dictionary<string, string> { ["Màu"] = "Đỏ" } },
                new { price = 20000m, stock = 3, attributes = new Dictionary<string, string> { ["màu"] = "đỏ" } },
            },
        });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, dup.StatusCode);
        Assert.True((await Json(dup)).GetProperty("message").TryGetProperty("variants", out _));
    }

    // ---------- Composite thuần ----------
    [Fact]
    public void Composite_aggregates_products_recursively()
    {
        var root = new CategoryNode(Guid.NewGuid(), null, "root");
        var child = new CategoryNode(Guid.NewGuid(), root.Id, "child");
        var p1 = Guid.NewGuid();
        var p2 = Guid.NewGuid();
        root.Add(child);
        root.Add(new ProductLeaf(p1));
        child.Add(new ProductLeaf(p2));

        Assert.Equal(2, root.ProductCount);
        Assert.Equal(1, child.ProductCount);
        Assert.Equal([p1, p2], root.ProductIds.OrderBy(x => x == p1 ? 0 : 1));
        Assert.Equal([root.Id, child.Id], root.CategoryIds());
        Assert.Same(child, root.Find(child.Id));
        Assert.Null(root.Find(Guid.NewGuid()));
    }

    [Fact]
    public void Forest_is_built_from_flat_rows()
    {
        var a = Category.Create("A", null);
        var b = Category.Create("B", a.Id);
        var p = Guid.NewGuid();
        var roots = CategoryNode.BuildForest([a, b], [(p, b.Id), (Guid.NewGuid(), Guid.NewGuid())]);   // dòng mồ côi bị bỏ qua

        var root = Assert.Single(roots);
        Assert.Equal(1, root.ProductCount);
        Assert.Equal([p], root.Find(b.Id)!.ProductIds);
    }
}
