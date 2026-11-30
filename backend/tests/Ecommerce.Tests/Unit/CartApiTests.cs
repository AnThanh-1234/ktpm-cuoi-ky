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
            new { categoryId, name = "Cart product", price = 25m, stock = 5 }));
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
            new { categoryId, name = "Cart product", price = 30m }));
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
