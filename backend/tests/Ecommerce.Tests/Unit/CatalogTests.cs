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

        // Admin chỉ xem/duyệt sản phẩm, không được chỉnh tồn kho của Seller -> 403 Forbidden.
        using var admin = await Admin();
        Assert.Equal(HttpStatusCode.Forbidden, (await admin.PutAsJsonAsync($"/products/{id}/stock", new { quantity = 5 })).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await admin.PutAsJsonAsync($"/products/{id}/stock/batch", new
        {
            items = new[] { new { variantId = (Guid?)null, quantity = 5 } },
        })).StatusCode);
    }

    // ---------- biến thể / tùy chọn sản phẩm ----------
    [Fact]
    public async Task Seller_creates_and_updates_product_with_variants_without_overwriting_real_stock()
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
        var v2Id = Guid.Parse(created.GetProperty("variants")[1].GetProperty("id").GetString()!);

        Assert.Equal(199000m, created.GetProperty("price").GetDecimal());
        Assert.Equal(10, created.GetProperty("stock").GetInt32());
        Assert.Equal(4, created.GetProperty("variants").GetArrayLength());
        Assert.Equal("AO-M-DEN", created.GetProperty("variants")[0].GetProperty("sku").GetString());
        Assert.Equal(199000m, created.GetProperty("variants")[0].GetProperty("price").GetDecimal()); // kế thừa giá gốc

        // Giả lập khách đã mua 2 chiếc biến thể v1 -> tồn kho thật của v1 giảm từ 3 xuống 1.
        await using (var saleScope = _factory.Services.CreateAsyncScope())
        {
            var invService = saleScope.ServiceProvider.GetRequiredService<IInventoryService>();
            Assert.True(await invService.TryReserveAsync([new StockLine(id, 2, v1Id)]));
        }

        // Seller sửa thông tin sản phẩm/SKU và gửi nhầm stock cũ (99) cho v1 -> Inventory KHÔNG bị ghi đè, v1 vẫn là 1!
        // Biến thể mới (AO-S-XANH) được tạo dòng tồn kho 4; các biến thể bị xóa (v2, v3, v4) được dọn dòng tồn kho.
        var updRes = await seller.PutAsJsonAsync($"/seller/products/{id}", new
        {
            name = "Áo khoác biến thể",
            description = "Mô tả đã cập nhật",
            price = 180000m,
            categoryId = cat,
            stock = 0,
            variants = new object[]
            {
                new { id = v1Id, sku = "AO-M-DEN-V2", price = 210000m, stock = 99, attributes = new Dictionary<string, string> { ["Size"] = "M", ["Màu"] = "Đen" } },
                new { sku = "AO-S-XANH", price = (decimal?)null, stock = 4, attributes = new Dictionary<string, string> { ["Size"] = "S", ["Màu"] = "Xanh" } },
            },
        });
        Assert.Equal(HttpStatusCode.OK, updRes.StatusCode);
        var updated = Data(await Json(updRes));
        var newVariantId = Guid.Parse(updated.GetProperty("variants")[1].GetProperty("id").GetString()!);
        Assert.Equal(5, updated.GetProperty("stock").GetInt32()); // 1 (v1 thật) + 4 (mới)
        Assert.Equal(1, updated.GetProperty("variants")[0].GetProperty("stock").GetInt32());
        Assert.Equal(4, updated.GetProperty("variants")[1].GetProperty("stock").GetInt32());
        Assert.Equal("AO-M-DEN-V2", updated.GetProperty("variants")[0].GetProperty("sku").GetString());
        Assert.Equal(180000m, updated.GetProperty("variants")[1].GetProperty("price").GetDecimal());

        await using (var checkScope = _factory.Services.CreateAsyncScope())
        {
            var reader = checkScope.ServiceProvider.GetRequiredService<IStockReader>();
            var variantStocks = await reader.GetVariantStockAsync([v1Id, v2Id, newVariantId]);
            Assert.Equal(1, variantStocks[v1Id]);
            Assert.Equal(4, variantStocks[newVariantId]);
            Assert.False(variantStocks.ContainsKey(v2Id)); // biến thể bị gỡ đã dọn tồn kho
        }

        // Chỉnh tồn kho biến thể tường minh qua PUT /products/{id}/stock kèm variantId
        var adjustRes = await seller.PutAsJsonAsync($"/products/{id}/stock", new { quantity = 7, variantId = v1Id });
        Assert.Equal(HttpStatusCode.OK, adjustRes.StatusCode);
        var afterAdjust = Data(await Json(await seller.GetAsync($"/seller/products/{id}")));
        Assert.Equal(11, afterAdjust.GetProperty("stock").GetInt32()); // 7 + 4
        Assert.Equal(7, afterAdjust.GetProperty("variants")[0].GetProperty("stock").GetInt32());

        // Chỉnh tồn kho hàng loạt nhiều biến thể trong 1 request PUT /products/{id}/stock/batch
        var batchRes = await seller.PutAsJsonAsync($"/products/{id}/stock/batch", new
        {
            items = new object[]
            {
                new { variantId = v1Id, quantity = 12 },
                new { variantId = newVariantId, quantity = 8 },
            },
        });
        Assert.Equal(HttpStatusCode.OK, batchRes.StatusCode);
        var afterBatch = Data(await Json(await seller.GetAsync($"/seller/products/{id}")));
        Assert.Equal(20, afterBatch.GetProperty("stock").GetInt32()); // 12 + 8
        Assert.Equal(12, afterBatch.GetProperty("variants")[0].GetProperty("stock").GetInt32());
        Assert.Equal(8, afterBatch.GetProperty("variants")[1].GetProperty("stock").GetInt32());

        // Batch với variantId không tồn tại -> 404; danh sách rỗng -> 422; seller khác -> 404
        Assert.Equal(HttpStatusCode.NotFound, (await seller.PutAsJsonAsync($"/products/{id}/stock/batch", new
        {
            items = new[] { new { variantId = Guid.NewGuid(), quantity = 5 } },
        })).StatusCode);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await seller.PutAsJsonAsync($"/products/{id}/stock/batch", new
        {
            items = Array.Empty<object>(),
        })).StatusCode);
        var (otherSeller, _) = await Seller();
        Assert.Equal(HttpStatusCode.NotFound, (await otherSeller.PutAsJsonAsync($"/products/{id}/stock/batch", new
        {
            items = new[] { new { variantId = v1Id, quantity = 1 } },
        })).StatusCode);
    }

    [Fact]
    public async Task Variants_null_keeps_existing_while_empty_array_clears_variants_and_their_stock()
    {
        var cat = await NewCategory("Ngữ nghĩa null vs rỗng");
        var (seller, _) = await Seller();

        var createRes = await seller.PostAsJsonAsync("/seller/products", new
        {
            name = "Giày biến thể",
            description = "Mô tả",
            price = 500000m,
            categoryId = cat,
            variants = new[]
            {
                new { sku = "G-40", price = 500000m, stock = 3, attributes = new Dictionary<string, string> { ["Size"] = "40" } },
                new { sku = "G-41", price = 500000m, stock = 4, attributes = new Dictionary<string, string> { ["Size"] = "41" } },
            },
        });
        var created = Data(await Json(createRes));
        var id = Guid.Parse(created.GetProperty("id").GetString()!);
        var v1 = Guid.Parse(created.GetProperty("variants")[0].GetProperty("id").GetString()!);
        var v2 = Guid.Parse(created.GetProperty("variants")[1].GetProperty("id").GetString()!);

        // variants: null -> giữ nguyên biến thể và tồn kho
        var keepRes = await seller.PutAsJsonAsync($"/seller/products/{id}", new
        {
            name = "Giày biến thể đổi tên",
            description = "Mô tả mới",
            price = 500000m,
            categoryId = cat,
            variants = (object?)null,
        });
        Assert.Equal(HttpStatusCode.OK, keepRes.StatusCode);
        var kept = Data(await Json(keepRes));
        Assert.Equal(2, kept.GetProperty("variants").GetArrayLength());
        Assert.Equal(7, kept.GetProperty("stock").GetInt32());

        // variants: [] -> xóa hết biến thể và dọn dòng tồn kho biến thể (không còn tồn cũ)
        var clearRes = await seller.PutAsJsonAsync($"/seller/products/{id}", new
        {
            name = "Giày đơn giản",
            description = "Mô tả mới",
            price = 500000m,
            categoryId = cat,
            variants = Array.Empty<object>(),
        });
        Assert.Equal(HttpStatusCode.OK, clearRes.StatusCode);
        var cleared = Data(await Json(clearRes));
        Assert.Equal(0, cleared.GetProperty("variants").GetArrayLength());
        Assert.Equal(0, cleared.GetProperty("stock").GetInt32());

        await using var scope = _factory.Services.CreateAsyncScope();
        Assert.Empty(await scope.ServiceProvider.GetRequiredService<IStockReader>().GetVariantStockAsync([v1, v2]));
    }

    [Fact]
    public async Task Upload_images_validates_magic_bytes_size_count_and_cleans_up_orphans()
    {
        var tempUploads = Path.Combine(Path.GetTempPath(), $"uploads-test-{Guid.NewGuid():N}");
        using var uploadFactory = TestHost.Create(s =>
        {
            s.RemoveAll<IInventoryService>();
            s.AddScoped<StockService>();
            s.AddScoped<IInventoryService>(sp => sp.GetRequiredService<StockService>());
        }).WithWebHostBuilder(b => b.UseSetting("Uploads:Root", tempUploads));

        try
        {
            var seller = uploadFactory.CreateClient();
            var sellerEmail = $"up{Guid.NewGuid():N}@test.com";
            Assert.Equal(HttpStatusCode.OK, (await seller.PostAsJsonAsync("/auth/register",
                new { name = "Seller Upload", email = sellerEmail, password = Password, confirmPassword = Password, role = "Seller" })).StatusCode);

            var admin = uploadFactory.CreateClient();
            Assert.Equal(HttpStatusCode.OK, (await admin.PostAsJsonAsync("/auth/login",
                new { email = "admin@shop.local", password = "Admin@123456" })).StatusCode);
            var catId = Guid.Parse(Data(await Json(await admin.PostAsJsonAsync("/admin/categories",
                new { name = "Upload Cat" }))).GetProperty("id").GetString()!);

            var pngBytes = new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D };
            var jpgBytes = new byte[] { 0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46 };

            static MultipartFormDataContent MakeUpload(params (string Name, string ContentType, byte[] Data)[] files)
            {
                var form = new MultipartFormDataContent();
                foreach (var (name, ct, data) in files)
                {
                    var content = new ByteArrayContent(data);
                    content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(ct);
                    form.Add(content, "files", name);
                }
                return form;
            }

            // 1) Hợp lệ (PNG + JPEG thật) -> 200 & tải lại được qua GET /uploads/products/{file}
            using var validForm = MakeUpload(("a.png", "image/png", pngBytes), ("b.jpg", "image/jpeg", jpgBytes));
            var okRes = await seller.PostAsync("/seller/products/images", validForm);
            Assert.Equal(HttpStatusCode.OK, okRes.StatusCode);
            var urls = Data(await Json(okRes)).GetProperty("urls").EnumerateArray().Select(x => x.GetString()!).ToArray();
            Assert.Equal(2, urls.Length);
            Assert.All(urls, u => Assert.StartsWith("/uploads/products/", u));

            var getImg = await seller.GetAsync(urls[0]);
            Assert.Equal(HttpStatusCode.OK, getImg.StatusCode);
            Assert.Equal("image/png", getImg.Content.Headers.ContentType?.MediaType);

            // 2) Giả mạo đuôi .jpg + Content-Type image/jpeg nhưng nội dung text -> 400 (chặn bởi magic bytes)
            using var spoofForm = MakeUpload(("fake.jpg", "image/jpeg", System.Text.Encoding.UTF8.GetBytes("not-a-jpeg-file")));
            Assert.Equal(HttpStatusCode.BadRequest, (await seller.PostAsync("/seller/products/images", spoofForm)).StatusCode);

            // 3) Quá 5MB -> 400
            var oversized = new byte[(5 * 1024 * 1024) + 16];
            Array.Copy(pngBytes, oversized, pngBytes.Length);
            using var bigForm = MakeUpload(("big.png", "image/png", oversized));
            Assert.Equal(HttpStatusCode.BadRequest, (await seller.PostAsync("/seller/products/images", bigForm)).StatusCode);

            // 4) Quá 10 file -> 400
            var eleven = Enumerable.Range(1, 11).Select(i => ($"p{i}.png", "image/png", pngBytes)).ToArray();
            using var manyForm = MakeUpload(eleven);
            Assert.Equal(HttpStatusCode.BadRequest, (await seller.PostAsync("/seller/products/images", manyForm)).StatusCode);

            // 5) Customer bị 403
            var customer = uploadFactory.CreateClient();
            Assert.Equal(HttpStatusCode.OK, (await customer.PostAsJsonAsync("/auth/register",
                new { name = "Khách", email = $"cu{Guid.NewGuid():N}@test.com", password = Password, confirmPassword = Password })).StatusCode);
            using var custForm = MakeUpload(("c.png", "image/png", pngBytes));
            Assert.Equal(HttpStatusCode.Forbidden, (await customer.PostAsync("/seller/products/images", custForm)).StatusCode);

            // 6) Dọn ảnh mồ côi khi cập nhật bỏ ảnh & khi xóa sản phẩm
            var prodRes = await seller.PostAsJsonAsync("/seller/products", new
            {
                name = "SP có ảnh",
                description = "Mô tả",
                price = 100000m,
                categoryId = catId,
                stock = 2,
                imageUrl = urls[0],
                imageUrls = urls,
            });
            Assert.Equal(HttpStatusCode.OK, prodRes.StatusCode);
            var prodId = Guid.Parse(Data(await Json(prodRes)).GetProperty("id").GetString()!);

            var file0 = Path.Combine(tempUploads, "products", Path.GetFileName(urls[0]));
            var file1 = Path.Combine(tempUploads, "products", Path.GetFileName(urls[1]));
            Assert.True(File.Exists(file0));
            Assert.True(File.Exists(file1));

            // Cập nhật chỉ giữ urls[0] -> file1 bị xóa khỏi đĩa
            Assert.Equal(HttpStatusCode.OK, (await seller.PutAsJsonAsync($"/seller/products/{prodId}", new
            {
                name = "SP có ảnh",
                description = "Mô tả",
                price = 100000m,
                categoryId = catId,
                imageUrl = urls[0],
                imageUrls = new[] { urls[0] },
            })).StatusCode);
            Assert.True(File.Exists(file0));
            Assert.False(File.Exists(file1));

            // Xóa sản phẩm -> file0 cũng bị xóa khỏi đĩa
            Assert.Equal(HttpStatusCode.OK, (await seller.DeleteAsync($"/seller/products/{prodId}")).StatusCode);
            Assert.False(File.Exists(file0));
        }
        finally
        {
            if (Directory.Exists(tempUploads)) Directory.Delete(tempUploads, recursive: true);
        }
    }

    [Fact]
    public async Task Product_rejects_untrusted_image_urls_and_accepts_https()
    {
        var cat = await NewCategory("Validate ảnh");
        var (seller, _) = await Seller();

        foreach (var badUrl in new[] { "javascript:alert(1)", "http://insecure.example/a.png", "/uploads/products/../secret.png", "ftp://files.local/a.jpg" })
        {
            var badRes = await seller.PostAsJsonAsync("/seller/products", new
            {
                name = "Ảnh lỗi",
                description = "Mô tả",
                price = 10000m,
                categoryId = cat,
                stock = 1,
                imageUrls = new[] { badUrl },
            });
            Assert.Equal(HttpStatusCode.UnprocessableEntity, badRes.StatusCode);
            Assert.True((await Json(badRes)).GetProperty("message").TryGetProperty("imageUrls", out _));
        }

        var okRes = await seller.PostAsJsonAsync("/seller/products", new
        {
            name = "Ảnh HTTPS hợp lệ",
            description = "Mô tả",
            price = 10000m,
            categoryId = cat,
            stock = 1,
            imageUrls = new[] { "https://cdn.example.com/product.png" },
            variants = new[]
            {
                new
                {
                    sku = "SKU-IMG-1",
                    price = 12000m,
                    stock = 3,
                    imageUrl = "https://cdn.example.com/variant-red.png",
                    attributes = new Dictionary<string, string> { ["Màu"] = "Đỏ" },
                },
            },
        });
        Assert.Equal(HttpStatusCode.OK, okRes.StatusCode);
        var okData = Data(await Json(okRes));
        Assert.Equal("https://cdn.example.com/variant-red.png", okData.GetProperty("variants")[0].GetProperty("imageUrl").GetString());

        // Biến thể có imageUrl độc hại -> 422
        var badVariantImg = await seller.PostAsJsonAsync("/seller/products", new
        {
            name = "Ảnh biến thể lỗi",
            description = "Mô tả",
            price = 10000m,
            categoryId = cat,
            variants = new[]
            {
                new
                {
                    price = 10000m,
                    stock = 1,
                    imageUrl = "javascript:alert(1)",
                    attributes = new Dictionary<string, string> { ["Màu"] = "Đen" },
                },
            },
        });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, badVariantImg.StatusCode);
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

    // ---------- Shop công khai & lọc theo SellerId ----------

    [Fact]
    public async Task Public_shop_endpoint_returns_active_seller_only_and_404_for_other_roles_or_locked()
    {
        var cat = await NewCategory("Cửa hàng");
        var (seller, sellerId) = await Seller();
        using var admin = await Admin();
        using var anon = _factory.CreateClient();

        var pVisible = await NewProduct(seller, cat, "Sản phẩm đang bán", 4);
        var pHidden = await NewProduct(seller, cat, "Sản phẩm bị ẩn", 2);
        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsync($"/admin/products/{pHidden}/hide", null)).StatusCode);

        // Seller đang hoạt động -> 200, chỉ đếm sản phẩm hiển thị
        var shopRes = await anon.GetAsync($"/shops/{sellerId}");
        Assert.Equal(HttpStatusCode.OK, shopRes.StatusCode);
        var shopData = Data(await Json(shopRes));
        Assert.Equal(sellerId, Guid.Parse(shopData.GetProperty("sellerId").GetString()!));
        Assert.Equal("Người bán", shopData.GetProperty("name").GetString());
        Assert.Equal(1, shopData.GetProperty("productCount").GetInt32());

        // Chi tiết sản phẩm trả kèm shop khớp Seller
        var detailRes = await anon.GetAsync($"/products/{pVisible}");
        Assert.Equal(HttpStatusCode.OK, detailRes.StatusCode);
        var detailShop = Data(await Json(detailRes)).GetProperty("shop");
        Assert.Equal(sellerId, Guid.Parse(detailShop.GetProperty("sellerId").GetString()!));
        Assert.Equal(1, detailShop.GetProperty("productCount").GetInt32());

        // Customer -> 404 (không lộ thông tin tài khoản không phải Seller)
        var custReg = await anon.PostAsJsonAsync("/auth/register", new
        {
            name = "Khách bí mật",
            email = $"c{Guid.NewGuid():N}@test.com",
            password = Password,
            confirmPassword = Password,
        });
        Assert.Equal(HttpStatusCode.OK, custReg.StatusCode);
        var customerId = Guid.Parse(Data(await Json(custReg)).GetProperty("user").GetProperty("id").GetString()!);
        Assert.Equal(HttpStatusCode.NotFound, (await anon.GetAsync($"/shops/{customerId}")).StatusCode);

        // Admin -> 404
        var adminProfile = Data(await Json(await admin.GetAsync("/user/profile")));
        var adminId = Guid.Parse(adminProfile.GetProperty("id").GetString()!);
        Assert.Equal(HttpStatusCode.NotFound, (await anon.GetAsync($"/shops/{adminId}")).StatusCode);

        // Không tồn tại -> 404
        Assert.Equal(HttpStatusCode.NotFound, (await anon.GetAsync($"/shops/{Guid.NewGuid()}")).StatusCode);

        // Seller bị khóa -> 404
        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsync($"/admin/users/{sellerId}/lock", null)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await anon.GetAsync($"/shops/{sellerId}")).StatusCode);
    }

    [Fact]
    public async Task Public_products_filter_by_sellerId_returns_only_visible_products_of_that_shop()
    {
        var cat = await NewCategory("Lọc theo Shop");
        var (sellerA, sellerAId) = await Seller();
        var (sellerB, sellerBId) = await Seller();
        using var admin = await Admin();
        using var anon = _factory.CreateClient();

        var a1 = await NewProduct(sellerA, cat, "Shop A - SP 1", 5);
        var a2 = await NewProduct(sellerA, cat, "Shop A - SP 2", 3);
        var aHidden = await NewProduct(sellerA, cat, "Shop A - Bị ẩn", 2);
        var b1 = await NewProduct(sellerB, cat, "Shop B - SP 1", 7);

        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsync($"/admin/products/{aHidden}/hide", null)).StatusCode);

        var resA = await anon.GetAsync($"/products?sellerId={sellerAId}&page=1&take=20");
        Assert.Equal(HttpStatusCode.OK, resA.StatusCode);
        var itemsA = Data(await Json(resA)).GetProperty("data").EnumerateArray()
            .Select(x => Guid.Parse(x.GetProperty("id").GetString()!))
            .ToArray();
        Assert.Equal(2, itemsA.Length);
        Assert.Contains(a1, itemsA);
        Assert.Contains(a2, itemsA);
        Assert.DoesNotContain(aHidden, itemsA);
        Assert.DoesNotContain(b1, itemsA);

        var resB = await anon.GetAsync($"/products?sellerId={sellerBId}&page=1&take=20");
        Assert.Equal(HttpStatusCode.OK, resB.StatusCode);
        var itemsB = Data(await Json(resB)).GetProperty("data").EnumerateArray()
            .Select(x => Guid.Parse(x.GetProperty("id").GetString()!))
            .ToArray();
        Assert.Equal([b1], itemsB);
    }

    [Fact]
    public async Task Public_categories_can_count_products_by_sellerId()
    {
        var rootCat = await NewCategory("Điện máy Shop");
        var childCat = await NewCategory("Tai nghe Shop", rootCat);
        var (sellerA, sellerAId) = await Seller();
        var (sellerB, sellerBId) = await Seller();
        using var admin = await Admin();
        using var anon = _factory.CreateClient();

        await NewProduct(sellerA, childCat, "Shop A - Tai nghe 1", 5);
        var aHidden = await NewProduct(sellerA, childCat, "Shop A - Ẩn", 3);
        await NewProduct(sellerB, rootCat, "Shop B - Loa 1", 4);
        await NewProduct(sellerB, childCat, "Shop B - Tai nghe 2", 4);
        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsync($"/admin/products/{aHidden}/hide", null)).StatusCode);

        // Toàn sàn: 1 (Shop A) + 2 (Shop B) = 3 sản phẩm dưới nhánh rootCat
        var allTree = Data(await Json(await anon.GetAsync("/categories"))).EnumerateArray().ToArray();
        var allRoot = allTree.Single(c => Guid.Parse(c.GetProperty("id").GetString()!) == rootCat);
        Assert.Equal(3, allRoot.GetProperty("productCount").GetInt32());

        // Lọc theo Shop A: chỉ 1 sản phẩm hiển thị
        var shopATree = Data(await Json(await anon.GetAsync($"/categories?sellerId={sellerAId}"))).EnumerateArray().ToArray();
        var shopARoot = shopATree.Single(c => Guid.Parse(c.GetProperty("id").GetString()!) == rootCat);
        Assert.Equal(1, shopARoot.GetProperty("productCount").GetInt32());

        // Lọc theo Shop B: 2 sản phẩm hiển thị
        var shopBTree = Data(await Json(await anon.GetAsync($"/categories?sellerId={sellerBId}"))).EnumerateArray().ToArray();
        var shopBRoot = shopBTree.Single(c => Guid.Parse(c.GetProperty("id").GetString()!) == rootCat);
        Assert.Equal(2, shopBRoot.GetProperty("productCount").GetInt32());
    }
}
