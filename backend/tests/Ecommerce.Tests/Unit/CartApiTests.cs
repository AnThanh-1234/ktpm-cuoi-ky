using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace Ecommerce.Tests.Unit;

public sealed class CartApiTests
{
    [Fact]
    public async Task Cart_mutations_merge_validate_stock_and_are_isolated_per_customer()
    {
        using var app = TestHost.Create();
        using var admin = app.CreateClient();
        using var seller = app.CreateClient();
        using var buyer = app.CreateClient();
        using var other = app.CreateClient();
        using var guest = app.CreateClient();
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.GetAsync("/cart")).StatusCode);
        await Register(seller, "Seller");
        await Register(buyer, "Customer");
        await Register(other, "Customer");
        Assert.Equal(HttpStatusCode.Forbidden, (await seller.GetAsync("/cart")).StatusCode);

        await Data(await admin.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" }));
        var category = await Data(await admin.PostAsJsonAsync("/admin/categories", new { name = "Cart test category" }));
        var categoryId = category.GetProperty("id").GetGuid();
        var product = await Data(await seller.PostAsJsonAsync("/seller/products",
            new { categoryId, name = "Cart product", description = "Cart product description", price = 25m, stock = 5 }));
        var productId = product.GetProperty("id").GetGuid();
        var path = $"/cart/items/{productId}";

        Assert.Equal(0, (await Data(await buyer.GetAsync("/cart"))).GetProperty("totalQuantity").GetInt32());
        await Data(await buyer.PostAsJsonAsync("/cart/items", new { productId, quantity = 2 }));
        var merged = await Data(await buyer.PostAsJsonAsync("/cart/items", new { productId, quantity = 3 }));
        Assert.Equal(5, merged.GetProperty("totalQuantity").GetInt32());
        Assert.Equal(125m, merged.GetProperty("subtotal").GetDecimal());
        Assert.Equal(1, merged.GetProperty("items").GetArrayLength());

        using var outOfStock = await buyer.PostAsJsonAsync("/cart/items", new { productId, quantity = 1 });
        Assert.Equal(HttpStatusCode.BadRequest, outOfStock.StatusCode);
        var error = await outOfStock.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("MSE10001", error.GetProperty("message").GetProperty("code").GetString());
        Assert.Equal(5, (await Data(await buyer.GetAsync("/cart"))).GetProperty("totalQuantity").GetInt32());
        Assert.Equal(5, (await Data(await guest.GetAsync($"/products/{productId}"))).GetProperty("stock").GetInt32());
        Assert.Equal(0, (await Data(await other.GetAsync("/cart"))).GetProperty("totalQuantity").GetInt32());

        await Data(await seller.PutAsJsonAsync($"/seller/products/{productId}",
            new { categoryId, name = "Cart product", description = "Cart product description", price = 30m }));
        var updated = await Data(await buyer.PutAsJsonAsync(path, new { quantity = 4 }));
        Assert.Equal(4, updated.GetProperty("totalQuantity").GetInt32());
        Assert.Equal(120m, updated.GetProperty("subtotal").GetDecimal());
        Assert.Equal(HttpStatusCode.NotFound, (await other.PutAsJsonAsync(path, new { quantity = 1 })).StatusCode);

        using var hide = await admin.PostAsync($"/admin/products/{productId}/hide", null);
        Assert.Equal(HttpStatusCode.OK, hide.StatusCode);
        var hidden = await Data(await buyer.GetAsync("/cart"));
        Assert.False(hidden.GetProperty("items")[0].GetProperty("isAvailable").GetBoolean());
        Assert.Equal(HttpStatusCode.NotFound, (await buyer.PostAsJsonAsync("/cart/items", new { productId, quantity = 1 })).StatusCode);
        Assert.Equal(0, (await Data(await buyer.DeleteAsync(path))).GetProperty("totalQuantity").GetInt32());
        Assert.Equal(0, (await Data(await buyer.DeleteAsync(path))).GetProperty("totalQuantity").GetInt32());
    }

    [Fact]
    public async Task Cart_supports_multiple_variants_of_same_product_and_requires_variantId()
    {
        using var app = TestHost.Create();
        using var admin = app.CreateClient();
        using var seller = app.CreateClient();
        using var buyer = app.CreateClient();

        await Register(seller, "Seller");
        await Register(buyer, "Customer");
        await Data(await admin.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" }));
        var category = await Data(await admin.PostAsJsonAsync("/admin/categories", new { name = "Variant cart category" }));
        var categoryId = category.GetProperty("id").GetGuid();

        var product = await Data(await seller.PostAsJsonAsync("/seller/products", new
        {
            categoryId,
            name = "Variant Shirt",
            description = "Shirt with variants",
            price = 100_000m,
            variants = new[]
            {
                new { sku = "SHIRT-M", price = 100_000m, stock = 3, attributes = new Dictionary<string, string> { ["Size"] = "M" } },
                new { sku = "SHIRT-L", price = 120_000m, stock = 2, attributes = new Dictionary<string, string> { ["Size"] = "L" } },
            },
        }));
        var productId = product.GetProperty("id").GetGuid();
        var variants = product.GetProperty("variants");
        var variantM = variants[0].GetProperty("id").GetGuid();
        var variantL = variants[1].GetProperty("id").GetGuid();

        // Missing variantId for variant product -> 422
        using var missingVariant = await buyer.PostAsJsonAsync("/cart/items", new { productId, quantity = 1 });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, missingVariant.StatusCode);

        // Add two distinct variants of the same product -> 2 separate cart lines
        await Data(await buyer.PostAsJsonAsync("/cart/items", new { productId, variantId = variantM, quantity = 2 }));
        var cart = await Data(await buyer.PostAsJsonAsync("/cart/items", new { productId, variantId = variantL, quantity = 1 }));
        Assert.Equal(2, cart.GetProperty("items").GetArrayLength());
        Assert.Equal(3, cart.GetProperty("totalQuantity").GetInt32());
        Assert.Equal(320_000m, cart.GetProperty("subtotal").GetDecimal());

        // Exceed variant L stock (2) -> 400 MSE10001
        using var overStock = await buyer.PutAsJsonAsync($"/cart/items/{productId}?variantId={variantL}", new { quantity = 3 });
        Assert.Equal(HttpStatusCode.BadRequest, overStock.StatusCode);

        // Update variant L quantity to 2, then remove variant M only
        var updated = await Data(await buyer.PutAsJsonAsync($"/cart/items/{productId}?variantId={variantL}", new { quantity = 2 }));
        Assert.Equal(4, updated.GetProperty("totalQuantity").GetInt32());
        Assert.Equal(440_000m, updated.GetProperty("subtotal").GetDecimal());

        var afterRemoveM = await Data(await buyer.DeleteAsync($"/cart/items/{productId}?variantId={variantM}"));
        Assert.Equal(1, afterRemoveM.GetProperty("items").GetArrayLength());
        Assert.Equal(variantL, afterRemoveM.GetProperty("items")[0].GetProperty("variantId").GetGuid());
        Assert.Equal("Size: L", afterRemoveM.GetProperty("items")[0].GetProperty("variantLabel").GetString());
    }

    private static async Task Register(HttpClient client, string role)
        => await Data(await client.PostAsJsonAsync("/auth/register", new
        {
            name = "Cart API test", email = $"{Guid.NewGuid():N}@test.com", role,
            password = "Abcdef1!", confirmPassword = "Abcdef1!"
        }));

    private static async Task<JsonElement> Data(HttpResponseMessage response)
    {
        using (response)
        {
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            return body.GetProperty("data");
        }
    }
}
