using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Ecommerce.Tests.Unit;

/// <summary>Module Review qua API thật. Việc "đã mua" được giả lập bằng FakePurchaseVerifier (Ordering được test riêng).</summary>
public class ReviewTests : IDisposable
{
    private const string Password = "Abcdef1!";
    private readonly FakePurchaseVerifier _purchases = new();
    private readonly WebApplicationFactory<Program> _factory;

    public ReviewTests()
    {
        _factory = TestHost.Create(s =>
        {
            s.RemoveAll<IPurchaseVerifier>();
            s.AddSingleton<IPurchaseVerifier>(_purchases);
        });
    }

    public void Dispose() => _factory.Dispose();

    private static async Task<JsonElement> Json(HttpResponseMessage r) => await r.Content.ReadFromJsonAsync<JsonElement>();
    private static JsonElement Data(JsonElement b) => b.GetProperty("data");

    private async Task<(HttpClient Client, Guid Id)> Register(string name, string? role = null)
    {
        var c = _factory.CreateClient();
        var r = await c.PostAsJsonAsync("/auth/register", new
        {
            name, email = $"u{Guid.NewGuid():N}@test.com", password = Password, confirmPassword = Password, role,
        });
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return (c, Guid.Parse(Data(await Json(r)).GetProperty("user").GetProperty("id").GetString()!));
    }

    private async Task<HttpClient> Admin()
    {
        var c = _factory.CreateClient();
        Assert.Equal(HttpStatusCode.OK,
            (await c.PostAsJsonAsync("/auth/login", new { email = "admin@shop.local", password = "Admin@123456" })).StatusCode);
        return c;
    }

    private async Task<Guid> NewProduct()
    {
        using var admin = await Admin();
        var cr = await admin.PostAsJsonAsync("/admin/categories", new { name = $"Cat {Guid.NewGuid():N}" });
        var cat = Guid.Parse(Data(await Json(cr)).GetProperty("id").GetString()!);
        var (seller, _) = await Register("Người bán", "Seller");
        var r = await seller.PostAsJsonAsync("/seller/products",
            new { name = "SP", description = "Mô tả", price = 1000, categoryId = cat, stock = 3 });
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return Guid.Parse(Data(await Json(r)).GetProperty("id").GetString()!);
    }

    [Fact]
    public async Task Customer_who_has_not_bought_cannot_review()
    {
        var product = await NewProduct();
        var (c, _) = await Register("Khách A");

        var mine = Data(await Json(await c.GetAsync($"/products/{product}/reviews/mine")));
        Assert.False(mine.GetProperty("canReview").GetBoolean());

        var r = await c.PostAsJsonAsync($"/products/{product}/reviews", new { rating = 5, comment = "ok" });
        Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);
    }

    [Fact]
    public async Task Buyer_can_create_update_and_delete_a_single_review()
    {
        var product = await NewProduct();
        var (c, id) = await Register("Nguyễn Văn An");
        _purchases.Allow(id, product);

        Assert.True(Data(await Json(await c.GetAsync($"/products/{product}/reviews/mine"))).GetProperty("canReview").GetBoolean());

        var created = await c.PostAsJsonAsync($"/products/{product}/reviews", new { rating = 4, comment = "  Tốt  " });
        Assert.Equal(HttpStatusCode.OK, created.StatusCode);
        var dto = Data(await Json(created));
        Assert.Equal("Tốt", dto.GetProperty("comment").GetString());
        Assert.Equal("N***n", dto.GetProperty("customerName").GetString());   // tên được che
        Assert.True(dto.GetProperty("isMine").GetBoolean());

        // Mỗi khách một đánh giá cho mỗi sản phẩm
        Assert.Equal(HttpStatusCode.Conflict,
            (await c.PostAsJsonAsync($"/products/{product}/reviews", new { rating = 5 })).StatusCode);

        var upd = await c.PutAsJsonAsync($"/products/{product}/reviews/mine", new { rating = 2, comment = "Tạm" });
        Assert.Equal(HttpStatusCode.OK, upd.StatusCode);
        Assert.Equal(2, Data(await Json(upd)).GetProperty("rating").GetInt32());

        Assert.Equal(HttpStatusCode.OK, (await c.DeleteAsync($"/products/{product}/reviews/mine")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await c.DeleteAsync($"/products/{product}/reviews/mine")).StatusCode);
    }

    [Fact]
    public async Task Rating_must_be_between_1_and_5()
    {
        var product = await NewProduct();
        var (c, id) = await Register("Khách B");
        _purchases.Allow(id, product);

        foreach (var bad in new[] { 0, 6 })
        {
            var r = await c.PostAsJsonAsync($"/products/{product}/reviews", new { rating = bad });
            Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
            Assert.True((await Json(r)).GetProperty("message").TryGetProperty("rating", out _));
        }
    }

    [Fact]
    public async Task Summary_and_list_are_public_and_aggregate_correctly()
    {
        var product = await NewProduct();
        foreach (var rating in new[] { 5, 4, 4 })
        {
            var (c, id) = await Register($"Khách {rating}");
            _purchases.Allow(id, product);
            Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync($"/products/{product}/reviews", new { rating })).StatusCode);
        }

        using var anon = _factory.CreateClient();
        var s = Data(await Json(await anon.GetAsync($"/products/{product}/reviews/summary")));
        Assert.Equal(3, s.GetProperty("count").GetInt32());
        Assert.Equal(4.3, s.GetProperty("average").GetDouble());
        Assert.Equal([0, 0, 0, 2, 1], s.GetProperty("distribution").EnumerateArray().Select(x => x.GetInt32()));

        var list = Data(await Json(await anon.GetAsync($"/products/{product}/reviews?page=1&take=2")));
        Assert.Equal(2, list.GetProperty("data").GetArrayLength());
        Assert.Equal(3, list.GetProperty("totalItem").GetInt32());
        Assert.All(list.GetProperty("data").EnumerateArray(), x => Assert.False(x.GetProperty("isMine").GetBoolean()));
    }

    [Fact]
    public async Task Empty_product_has_zero_summary()
    {
        var product = await NewProduct();
        using var anon = _factory.CreateClient();
        var s = Data(await Json(await anon.GetAsync($"/products/{product}/reviews/summary")));
        Assert.Equal(0, s.GetProperty("count").GetInt32());
        Assert.Equal(0, s.GetProperty("average").GetDouble());
    }

    [Fact]
    public async Task Reviewing_an_unknown_product_is_404_and_requires_login()
    {
        var (c, _) = await Register("Khách C");
        Assert.Equal(HttpStatusCode.NotFound,
            (await c.PostAsJsonAsync($"/products/{Guid.NewGuid()}/reviews", new { rating = 5 })).StatusCode);

        using var anon = _factory.CreateClient();
        Assert.Equal(HttpStatusCode.Unauthorized,
            (await anon.PostAsJsonAsync($"/products/{Guid.NewGuid()}/reviews", new { rating = 5 })).StatusCode);
    }

    [Fact]
    public async Task Admin_can_remove_any_review_but_customers_cannot()
    {
        var product = await NewProduct();
        var (c, id) = await Register("Khách D");
        _purchases.Allow(id, product);
        var reviewId = Data(await Json(await c.PostAsJsonAsync($"/products/{product}/reviews", new { rating = 1, comment = "spam" })))
            .GetProperty("id").GetString();

        Assert.Equal(HttpStatusCode.Forbidden, (await c.DeleteAsync($"/admin/reviews/{reviewId}")).StatusCode);

        using var admin = await Admin();
        Assert.Equal(HttpStatusCode.OK, (await admin.DeleteAsync($"/admin/reviews/{reviewId}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await admin.DeleteAsync($"/admin/reviews/{reviewId}")).StatusCode);
    }

    [Fact]
    public async Task Deleting_a_product_removes_its_reviews()
    {
        using var admin = await Admin();
        var cat = Guid.Parse(Data(await Json(await admin.PostAsJsonAsync("/admin/categories", new { name = "Xóa SP" })))
            .GetProperty("id").GetString()!);
        var (seller, _) = await Register("Người bán", "Seller");
        var product = Guid.Parse(Data(await Json(await seller.PostAsJsonAsync("/seller/products",
            new { name = "SP", description = "Mô tả", price = 1000, categoryId = cat, stock = 1 }))).GetProperty("id").GetString()!);

        var (c, id) = await Register("Khách E");
        _purchases.Allow(id, product);
        await c.PostAsJsonAsync($"/products/{product}/reviews", new { rating = 5 });

        Assert.Equal(HttpStatusCode.OK, (await seller.DeleteAsync($"/seller/products/{product}")).StatusCode);

        using var anon = _factory.CreateClient();
        var s = Data(await Json(await anon.GetAsync($"/products/{product}/reviews/summary")));
        Assert.Equal(0, s.GetProperty("count").GetInt32());   // handler Observer đã dọn
    }
}

internal sealed class FakePurchaseVerifier : IPurchaseVerifier
{
    private readonly HashSet<(Guid, Guid)> _allowed = [];
    public void Allow(Guid customer, Guid product) => _allowed.Add((customer, product));

    public Task<bool> HasPurchasedAsync(Guid customerId, Guid productId, bool deliveredOnly, CancellationToken ct = default)
        => Task.FromResult(_allowed.Contains((customerId, productId)));
}
