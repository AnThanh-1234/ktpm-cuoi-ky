using System.Net;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Notification.Entities;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Tests.E2E;

public sealed class OrderingE2ETests
{
    [Fact]
    public async Task Openapi_lists_ordering_and_payment_callback_routes()
    {
        using var host = CreateHost();
        using var client = host.CreateClient();

        using var response = await client.GetAsync("/openapi/v1.json");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var document = await response.Content.ReadAsStringAsync();
        Assert.Contains("/orders/checkout", document);
        Assert.Contains("/payments/{method}/callback", document);
    }

    [Fact]
    public async Task Customer_can_checkout_momo_receive_duplicate_callback_and_read_paid_order()
    {
        var customerId = Guid.NewGuid();
        using var host = CreateHost();
        using var client = host.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-Role", Roles.Customer);
        client.DefaultRequestHeaders.Add("X-Test-User", customerId.ToString());

        using var checkout = await client.PostAsJsonAsync("/orders/checkout", new
        {
            address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            paymentMethod = PaymentMethods.Momo,
            voucherCode = (string?)null,
        });
        Assert.True(checkout.StatusCode == HttpStatusCode.OK,
            await checkout.Content.ReadAsStringAsync());

        var checkoutBody = await checkout.Content.ReadFromJsonAsync<JsonElement>();
        var order = checkoutBody.GetProperty("data").GetProperty("order");
        var orderId = order.GetProperty("id").GetGuid();
        Assert.Equal("Pending", order.GetProperty("status").GetString());
        Assert.StartsWith("mock://momo/pay/", order.GetProperty("paymentUrl").GetString());

        var callbackBody = new
        {
            orderId,
            paid = "true",
            reference = "MOMO-e2e-reference",
        };
        using var callback1 = await client.PostAsJsonAsync("/payments/momo/callback", callbackBody);
        using var callback2 = await client.PostAsJsonAsync("/payments/momo/callback", new
        {
            orderId,
            paid = "true",
            reference = "MOMO-different-retry-reference",
        });
        Assert.Equal(HttpStatusCode.OK, callback1.StatusCode);
        Assert.Equal(HttpStatusCode.OK, callback2.StatusCode);

        using var detail = await client.GetAsync($"/orders/{orderId}");
        Assert.Equal(HttpStatusCode.OK, detail.StatusCode);
        var detailBody = await detail.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Paid", detailBody.GetProperty("data").GetProperty("status").GetString());
    }

    [Fact]
    public async Task Repeated_checkout_request_with_same_key_returns_same_order_and_reserves_once()
    {
        var customerId = Guid.NewGuid();
        using var host = CreateHost();
        using var client = host.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-Role", Roles.Customer);
        client.DefaultRequestHeaders.Add("X-Test-User", customerId.ToString());
        client.DefaultRequestHeaders.Add("Idempotency-Key", Guid.NewGuid().ToString());

        async Task<Guid> Checkout()
        {
            using var response = await client.PostAsJsonAsync("/orders/checkout", new
            {
                address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
                paymentMethod = PaymentMethods.CashOnDelivery,
                voucherCode = (string?)null,
            });
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            return body.GetProperty("data").GetProperty("order").GetProperty("id").GetGuid();
        }

        var firstOrderId = await Checkout();
        var retriedOrderId = await Checkout();

        Assert.Equal(firstOrderId, retriedOrderId);
        Assert.Equal(1, ((FakeInventory)host.Services.GetRequiredService<IInventoryService>()).ReserveCalls);
        using var scope = host.Services.CreateScope();
        var notification = await scope.ServiceProvider.GetRequiredService<AppDbContext>()
            .Set<InAppNotification>()
            .SingleAsync(n => n.UserId == customerId && n.Type == "order_placed");
        Assert.False(notification.IsRead);
    }

    [Fact]
    public async Task Cancelled_momo_order_ignores_late_callback_after_releasing_stock()
    {
        var customerId = Guid.NewGuid();
        using var host = CreateHost();
        using var client = host.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-Role", Roles.Customer);
        client.DefaultRequestHeaders.Add("X-Test-User", customerId.ToString());

        using var checkout = await client.PostAsJsonAsync("/orders/checkout", new
        {
            address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            paymentMethod = PaymentMethods.Momo,
            voucherCode = (string?)null,
        });
        Assert.Equal(HttpStatusCode.OK, checkout.StatusCode);
        var checkoutBody = await checkout.Content.ReadFromJsonAsync<JsonElement>();
        var orderId = checkoutBody.GetProperty("data").GetProperty("order").GetProperty("id").GetGuid();

        using var cancel = await client.PostAsync($"/orders/{orderId}/cancel", null);
        Assert.Equal(HttpStatusCode.OK, cancel.StatusCode);
        using var callback = await client.PostAsJsonAsync("/payments/momo/callback", new
        {
            orderId,
            paid = "true",
            reference = "MOMO-after-cancel",
        });

        Assert.Equal(HttpStatusCode.OK, callback.StatusCode);
        Assert.Equal(1, ((FakeInventory)host.Services.GetRequiredService<IInventoryService>()).ReleaseCalls);
        using var detail = await client.GetAsync($"/orders/{orderId}");
        var detailBody = await detail.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Cancelled", detailBody.GetProperty("data").GetProperty("status").GetString());
    }

    [Fact]
    public async Task Customer_can_cancel_pending_cod_order_but_another_customer_cannot_read_it()
    {
        var customerId = Guid.NewGuid();
        using var host = CreateHost();
        using var client = host.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-Role", Roles.Customer);
        client.DefaultRequestHeaders.Add("X-Test-User", customerId.ToString());

        using var checkout = await client.PostAsJsonAsync("/orders/checkout", new
        {
            address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            paymentMethod = PaymentMethods.CashOnDelivery,
            voucherCode = (string?)null,
        });
        Assert.True(checkout.StatusCode == HttpStatusCode.OK,
            await checkout.Content.ReadAsStringAsync());
        var body = await checkout.Content.ReadFromJsonAsync<JsonElement>();
        var orderId = body.GetProperty("data").GetProperty("order").GetProperty("id").GetGuid();

        using var otherClient = host.CreateClient();
        otherClient.DefaultRequestHeaders.Add("X-Test-Role", Roles.Customer);
        otherClient.DefaultRequestHeaders.Add("X-Test-User", Guid.NewGuid().ToString());
        using var hidden = await otherClient.GetAsync($"/orders/{orderId}");
        Assert.Equal(HttpStatusCode.NotFound, hidden.StatusCode);

        using var cancel = await client.PostAsync($"/orders/{orderId}/cancel", null);
        Assert.Equal(HttpStatusCode.OK, cancel.StatusCode);
        using var repeatedCancel = await client.PostAsync($"/orders/{orderId}/cancel", null);
        Assert.Equal(HttpStatusCode.BadRequest, repeatedCancel.StatusCode);
        Assert.Equal(1, ((FakeInventory)host.Services.GetRequiredService<IInventoryService>()).ReleaseCalls);
        using var detail = await client.GetAsync($"/orders/{orderId}");
        var detailBody = await detail.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Cancelled", detailBody.GetProperty("data").GetProperty("status").GetString());
    }

    private static WebApplicationFactory<Program> CreateHost()
        => TestHost.Create(services =>
        {
            services.RemoveAll<ICartService>();
            services.RemoveAll<ICatalogService>();
            services.RemoveAll<IInventoryService>();
            services.RemoveAll<IShippingService>();
            services.RemoveAll<IPromotionService>();
            services.AddSingleton<ICartService, FakeCart>();
            services.AddSingleton<ICatalogService, FakeCatalog>();
            services.AddSingleton<IInventoryService, FakeInventory>();
            services.AddSingleton<IShippingService, FakeShipping>();
            services.AddSingleton<IPromotionService, FakePromotion>();
            services.AddAuthentication("OrderingTest")
                .AddScheme<AuthenticationSchemeOptions, HeaderAuthenticationHandler>("OrderingTest", _ => { });
        });

    private sealed class HeaderAuthenticationHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder) : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
    {
        protected override Task<AuthenticateResult> HandleAuthenticateAsync()
        {
            if (!Guid.TryParse(Request.Headers["X-Test-User"], out var id)
                || string.IsNullOrWhiteSpace(Request.Headers["X-Test-Role"]))
                return Task.FromResult(AuthenticateResult.NoResult());

            var claims = new[]
            {
                new Claim("sub", id.ToString()),
                new Claim("role", Request.Headers["X-Test-Role"].ToString()),
            };
            var principal = new ClaimsPrincipal(new ClaimsIdentity(claims, Scheme.Name, "name", "role"));
            return Task.FromResult(AuthenticateResult.Success(
                new AuthenticationTicket(principal, Scheme.Name)));
        }
    }

    private sealed class FakeCart : ICartService
    {
        public Task<CartDto> GetCartAsync(Guid customerId, CancellationToken ct = default)
            => Task.FromResult(new CartDto(customerId,
                [new CartItemDto(FakeCatalog.ProductId, "stale name", 1m, 2)]));

        public Task ClearAsync(Guid customerId, CancellationToken ct = default) => Task.CompletedTask;
    }

    private sealed class FakeCatalog : ICatalogService
    {
        public static readonly Guid ProductId = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");

        public Task<ProductDto?> GetProductAsync(Guid productId, CancellationToken ct = default)
            => Task.FromResult<ProductDto?>(productId == ProductId ? Product : null);

        public Task<IReadOnlyList<ProductDto>> GetProductsAsync(
            IEnumerable<Guid> productIds,
            CancellationToken ct = default)
            => Task.FromResult<IReadOnlyList<ProductDto>>([Product]);

        private static ProductDto Product => new(
            ProductId,
            Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc"),
            "Current product",
            10m,
            false);
    }

    private sealed class FakeInventory : IInventoryService
    {
        public int ReserveCalls { get; private set; }
        public int ReleaseCalls { get; private set; }

        public Task<bool> TryReserveAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
        {
            ReserveCalls++;
            return Task.FromResult(true);
        }

        public Task ReleaseAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
        {
            ReleaseCalls++;
            return Task.CompletedTask;
        }
    }

    private sealed class FakeShipping : IShippingService
    {
        public Task<ShippingQuote> QuoteAsync(ShipmentRequest request, CancellationToken ct = default)
            => Task.FromResult(new ShippingQuote(5m, 3));
    }

    private sealed class FakePromotion : IPromotionService
    {
        public Task<PromotionResult> ApplyAsync(
            string? voucherCode, decimal subtotal, decimal shippingFee, CancellationToken ct = default)
            => Task.FromResult(new PromotionResult(subtotal, shippingFee, 0m, 0m, voucherCode));
    }
}
