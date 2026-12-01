using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Ecommerce.Api.Modules.Promotion.Contracts;

namespace Ecommerce.Tests.Unit;

public sealed class PromotionApiTests
{
    [Fact]
    public async Task Voucher_kind_is_a_string_enum_in_admin_json_and_openapi()
    {
        using var app = TestHost.Create();
        using var admin = app.CreateClient();
        var document = await admin.GetFromJsonAsync<JsonElement>("/openapi/v1.json");
        var schemas = document.GetProperty("components").GetProperty("schemas");
        var enumeration = schemas.GetProperty(nameof(VoucherDiscountKind));
        Assert.Equal("string", enumeration.GetProperty("type").GetString());
        var names = Enum.GetNames<VoucherDiscountKind>();
        Assert.Equal(names, enumeration.GetProperty("enum").EnumerateArray().Select(value => value.GetString()));
        foreach (var schemaName in new[] { nameof(CreateVoucherRequest), nameof(VoucherRequest), nameof(VoucherDto) })
        {
            var kind = schemas.GetProperty(schemaName).GetProperty("properties").GetProperty("kind");
            Assert.Equal("#/components/schemas/VoucherDiscountKind", kind.GetProperty("$ref").GetString());
        }

        await Data(await admin.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" }));
        foreach (var name in names)
        {
            var freeShipping = name == nameof(VoucherDiscountKind.None);
            var voucher = await Data(await admin.PostAsJsonAsync("/admin/vouchers", new
            {
                code = $"SCHEMA-{name}", kind = name, value = freeShipping ? 0 : 10, freeShipping
            }));
            Assert.Equal(name, voucher.GetProperty("kind").GetString());
        }
    }

    [Fact]
    public async Task Admin_manages_codes_and_customer_preview_uses_the_current_rule()
    {
        using var app = TestHost.Create();
        using var admin = app.CreateClient();
        using var seller = app.CreateClient();
        using var customer = app.CreateClient();
        using var guest = app.CreateClient();
        await Data(await admin.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" }));
        await Register(seller, "Seller");
        await Register(customer, "Customer");
        const string vouchers = "/admin/vouchers";
        const string apply = "/promotions/apply";
        var request = new { voucherCode = " fReE20 ", address = "30 Test Street" };
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PostAsJsonAsync(apply, request)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await customer.GetAsync(vouchers)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await admin.PostAsJsonAsync(apply, request)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await customer.PostAsJsonAsync(apply, request)).StatusCode);

        var rule = new { code = "free20", kind = "None", freeShipping = true };
        Assert.Equal("FREE20", (await Data(await admin.PostAsJsonAsync(vouchers, rule))).GetProperty("code").GetString());
        Assert.Equal(HttpStatusCode.Conflict, (await admin.PostAsJsonAsync(vouchers, rule)).StatusCode);
        Assert.Contains((await Data(await admin.GetAsync(vouchers))).EnumerateArray(),
            v => v.GetProperty("code").GetString() == "FREE20");
        Assert.True((await Data(await admin.GetAsync(vouchers + "/free20"))).GetProperty("freeShipping").GetBoolean());

        var category = await Data(await admin.PostAsJsonAsync("/admin/categories", new { name = "Promotion test" }));
        var product = await Data(await seller.PostAsJsonAsync("/seller/products", new
        {
            categoryId = category.GetProperty("id").GetGuid(), name = "Promotion item", description = "Promotion item description", price = 50m, stock = 5
        }));
        await Data(await customer.PostAsJsonAsync("/cart/items", new { productId = product.GetProperty("id").GetGuid(), quantity = 2 }));

        var freeShip = await Data(await customer.PostAsJsonAsync(apply, request));
        Assert.Equal(100m, freeShip.GetProperty("subtotal").GetDecimal());
        var fee = freeShip.GetProperty("shippingFee").GetDecimal();
        Assert.True(fee > 0m);
        Assert.Equal(fee, freeShip.GetProperty("promotion").GetProperty("shippingDiscount").GetDecimal());
        Assert.Equal(100m, freeShip.GetProperty("promotion").GetProperty("finalPrice").GetDecimal());

        var updated = await Data(await admin.PutAsJsonAsync(vouchers + "/FREE20", new { kind = "Fixed", value = 20m, freeShipping = true }));
        Assert.Equal(nameof(VoucherDiscountKind.Fixed), updated.GetProperty("kind").GetString());
        var combined = (await Data(await customer.PostAsJsonAsync(apply, request))).GetProperty("promotion");
        Assert.Equal(20m, combined.GetProperty("itemsDiscount").GetDecimal());
        Assert.Equal(80m, combined.GetProperty("finalPrice").GetDecimal());

        Assert.Equal(HttpStatusCode.OK, (await admin.DeleteAsync(vouchers + "/FREE20")).StatusCode);
        using var invalid = await customer.PostAsJsonAsync(apply, request);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, invalid.StatusCode);
        var error = await invalid.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("MSE10002", error.GetProperty("message").GetProperty("voucherCode").GetProperty("code").GetString());
    }

    private static async Task Register(HttpClient client, string role)
        => await Data(await client.PostAsJsonAsync("/auth/register", new
        {
            name = "Promotion API test", email = $"{Guid.NewGuid():N}@test.com", role,
            password = "Abcdef1!", confirmPassword = "Abcdef1!"
        }));

    private static async Task<JsonElement> Data(HttpResponseMessage response)
    {
        using (response)
        {
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("data");
        }
    }
}
