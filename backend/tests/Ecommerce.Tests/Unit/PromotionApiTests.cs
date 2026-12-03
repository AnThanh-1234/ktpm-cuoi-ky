using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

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
        using var other = app.CreateClient();
        using var guest = app.CreateClient();
        await Data(await admin.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" }));
        await Register(seller, "Seller");
        await Register(customer, "Customer");
        await Register(other, "Customer");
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
        await Data(await other.PostAsJsonAsync("/cart/items", new { productId = product.GetProperty("id").GetGuid(), quantity = 2 }));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await customer.PostAsJsonAsync(apply, request)).StatusCode);
        const string savedPath = "/promotions/vouchers/saved";
        await Data(await customer.PostAsJsonAsync("/promotions/vouchers/claim", new { code = "FREE20" }));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await other.PostAsJsonAsync(apply, request)).StatusCode);

        var freeShip = await Data(await customer.PostAsJsonAsync(apply, request));
        Assert.Equal(100m, freeShip.GetProperty("subtotal").GetDecimal());
        var fee = freeShip.GetProperty("shippingFee").GetDecimal();
        Assert.True(fee > 0m);
        Assert.Equal(fee, freeShip.GetProperty("promotion").GetProperty("shippingDiscount").GetDecimal());
        Assert.Equal(100m, freeShip.GetProperty("promotion").GetProperty("finalPrice").GetDecimal());
        Assert.Equal(JsonValueKind.Null, (await Data(await customer.GetAsync(savedPath)))[0].GetProperty("usedAt").ValueKind);

        var updated = await Data(await admin.PutAsJsonAsync(vouchers + "/FREE20", new { kind = "Fixed", value = 20m, freeShipping = true }));
        Assert.Equal(nameof(VoucherDiscountKind.Fixed), updated.GetProperty("kind").GetString());
        var combined = (await Data(await customer.PostAsJsonAsync(apply, request))).GetProperty("promotion");
        Assert.Equal(20m, combined.GetProperty("itemsDiscount").GetDecimal());
        Assert.Equal(80m, combined.GetProperty("finalPrice").GetDecimal());

        await Data(await admin.PutAsJsonAsync(vouchers + "/FREE20", new { kind = "Fixed", value = 20m, isActive = false }));
        using var invalid = await customer.PostAsJsonAsync(apply, request);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, invalid.StatusCode);
        var error = await invalid.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("MSE10002", error.GetProperty("message").GetProperty("voucherCode").GetProperty("code").GetString());
        await Data(await admin.PutAsJsonAsync(vouchers + "/FREE20",
            new { kind = "Fixed", value = 20m, expiresAt = DateTimeOffset.UtcNow.AddDays(-1) }));
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await customer.PostAsJsonAsync(apply, request)).StatusCode);
        await Data(await admin.PutAsJsonAsync(vouchers + "/FREE20", new { kind = "Fixed", value = 20m }));
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var claim = await db.Set<CustomerVoucher>().SingleAsync();
        db.Entry(claim).Property(v => v.UsedAt).CurrentValue = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync();
        Assert.Equal(HttpStatusCode.UnprocessableEntity, (await customer.PostAsJsonAsync(apply, request)).StatusCode);
    }

    [Fact]
    public async Task Customer_wallet_is_private_and_claim_is_idempotent()
    {
        using var app = TestHost.Create();
        using var admin = app.CreateClient();
        using var customer = app.CreateClient();
        using var otherCustomer = app.CreateClient();
        using var guest = app.CreateClient();
        await Data(await admin.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" }));
        await Register(customer, "Customer");
        await Register(otherCustomer, "Customer");
        const string wallet = "/promotions/vouchers";
        await Data(await admin.PostAsJsonAsync("/admin/vouchers", new { code = "WALLET", kind = "Fixed", value = 10 }));
        await Data(await admin.PostAsJsonAsync("/admin/vouchers", new
        {
            code = "EXPIRED", kind = "Fixed", value = 10, expiresAt = DateTimeOffset.UtcNow.AddDays(-1)
        }));
        await Data(await admin.PostAsJsonAsync("/admin/vouchers", new
        {
            code = "DISABLED", kind = "Fixed", value = 10, isActive = false
        }));
        var request = new { code = " wallet " };
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PostAsJsonAsync(wallet + "/claim", request)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await admin.GetAsync(wallet)).StatusCode);
        Assert.Contains((await Data(await customer.GetAsync(wallet))).EnumerateArray(),
            entry => entry.GetProperty("status").GetString() == "available" &&
                     entry.GetProperty("voucher").GetProperty("code").GetString() == "WALLET");
        foreach (var code in new[] { "EXPIRED", "DISABLED" })
            Assert.Equal(HttpStatusCode.BadRequest, (await customer.PostAsJsonAsync(wallet + "/claim", new { code })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await customer.PostAsJsonAsync(wallet + "/claim", new { code = "MISSING" })).StatusCode);

        var first = await Data(await customer.PostAsJsonAsync(wallet + "/claim", request));
        var again = await Data(await customer.PostAsJsonAsync(wallet + "/claim", request));
        Assert.Equal("saved", first.GetProperty("status").GetString());
        Assert.Equal(first.GetProperty("claimedAt").GetDateTimeOffset(), again.GetProperty("claimedAt").GetDateTimeOffset());
        Assert.Equal(1, (await Data(await customer.GetAsync(wallet + "/saved"))).GetArrayLength());
        Assert.Equal(0, (await Data(await otherCustomer.GetAsync(wallet + "/saved"))).GetArrayLength());
        Assert.Equal(HttpStatusCode.Conflict, (await admin.DeleteAsync("/admin/vouchers/WALLET")).StatusCode);

        await Data(await admin.PutAsJsonAsync("/admin/vouchers/WALLET", new { kind = "Fixed", value = 10, isActive = false }));
        var saved = (await Data(await customer.GetAsync(wallet + "/saved"))).EnumerateArray().Single();
        Assert.Equal("disabled", saved.GetProperty("status").GetString());

        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var claim = await db.Set<CustomerVoucher>().SingleAsync();
        db.Entry(claim).Property(c => c.UsedAt).CurrentValue = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync();
        var used = (await Data(await customer.GetAsync(wallet + "/saved"))).EnumerateArray().Single();
        Assert.Equal("used", used.GetProperty("status").GetString());
        Assert.Equal("used", (await Data(await customer.PostAsJsonAsync(wallet + "/claim", request)))
            .GetProperty("status").GetString());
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
