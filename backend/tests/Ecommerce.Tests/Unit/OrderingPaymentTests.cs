using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Ordering.Entities;
using Ecommerce.Api.Modules.Ordering.Services;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Payment.Providers;
using Ecommerce.Api.Modules.Payment.Services;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Tests.Unit;

public sealed class OrderingPaymentTests
{
    [Fact]
    public async Task Checkout_creates_pending_cod_order_and_clears_cart()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var cart = new FakeCart();
        var orderService = new OrderService(db, inventory);
        var payments = CreatePaymentService(orderService);
        var checkout = CreateCheckout(db, cart, inventory, payments);

        var result = await checkout.CheckoutAsync(cart.CustomerId, new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.CashOnDelivery,
        });

        Assert.Equal(OrderStatus.Pending, result.Order.Status);
        Assert.Equal(0m, result.Order.ItemsDiscount);
        Assert.Equal(5m, result.Order.ShippingFee);
        Assert.Null(result.PaymentUrl);
        Assert.True(cart.Cleared);
        Assert.Equal(1, inventory.ReserveCalls);
        Assert.Single(await db.Set<Order>().ToListAsync());
    }

    [Fact]
    public async Task Repeated_momo_callback_marks_order_paid_only_once()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var cart = new FakeCart();
        var orderService = new OrderService(db, inventory);
        var payments = CreatePaymentService(orderService);
        var checkout = CreateCheckout(db, cart, inventory, payments);
        var checkoutResult = await checkout.CheckoutAsync(cart.CustomerId, new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.Momo,
        });
        var callback = new Dictionary<string, string>
        {
            ["orderId"] = checkoutResult.Order.Id.ToString(),
            ["paid"] = "true",
            ["reference"] = "MOMO-test-reference",
        };

        await payments.HandleCallbackAsync(PaymentMethods.Momo, callback);
        await payments.HandleCallbackAsync(PaymentMethods.Momo, callback);

        var order = await orderService.GetForCustomerAsync(cart.CustomerId, checkoutResult.Order.Id);
        Assert.Equal(OrderStatus.Paid, order.Status);
        Assert.Equal("MOMO-test-reference", (await db.Set<Order>().SingleAsync()).PaymentReference);
    }

    [Fact]
    public async Task Customer_can_cancel_pending_order_once_and_stock_is_released()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var cart = new FakeCart();
        var orderService = new OrderService(db, inventory);
        var checkout = CreateCheckout(db, cart, inventory, CreatePaymentService(orderService));
        var result = await checkout.CheckoutAsync(cart.CustomerId, new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.CashOnDelivery,
        });

        await orderService.CancelForCustomerAsync(cart.CustomerId, result.Order.Id);
        var error = await Assert.ThrowsAsync<ApiException>(
            () => orderService.CancelForCustomerAsync(cart.CustomerId, result.Order.Id));

        Assert.Equal(1, inventory.ReleaseCalls);
        Assert.Equal(OrderStatus.Cancelled,
            (await orderService.GetForCustomerAsync(cart.CustomerId, result.Order.Id)).Status);
        Assert.Equal(StatusCodes.Status400BadRequest, error.StatusCode);
    }

    [Fact]
    public async Task Seller_only_sees_own_lines_and_cannot_transition_a_mixed_seller_order()
    {
        var db = CreateDb();
        var sellerA = Guid.NewGuid();
        var sellerB = Guid.NewGuid();
        var productA = Guid.NewGuid();
        var productB = Guid.NewGuid();
        var customer = Guid.NewGuid();
        var order = Order.Create(
            Guid.NewGuid(),
            customer,
            "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethods.CashOnDelivery,
            30m,
            0m,
            0m,
            0m,
            [
                OrderLine.Create(productA, sellerA, "Product A", 10m, 1),
                OrderLine.Create(productB, sellerB, "Product B", 20m, 1),
            ]);
        db.Set<Order>().Add(order);
        await db.SaveChangesAsync();
        var service = new OrderService(db, new FakeInventory());

        var sellerPage = await service.ListForSellerAsync(sellerA, new OrderListQuery());
        var error = await Assert.ThrowsAsync<ApiException>(
            () => service.TransitionForSellerAsync(sellerA, order.Id, OrderStatus.Confirmed));

        var visibleOrder = Assert.Single(sellerPage.Data);
        var visibleLine = Assert.Single(visibleOrder.Items);
        Assert.Equal(productA, visibleLine.ProductId);
        Assert.Equal(10m, visibleOrder.SellerSubtotal);
        Assert.Equal(StatusCodes.Status403Forbidden, error.StatusCode);
    }

    private static AppDbContext CreateDb()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static PaymentService CreatePaymentService(OrderService orders)
        => new([new CodProvider(), new MomoProvider()], orders);

    private static CheckoutFacade CreateCheckout(
        AppDbContext db,
        FakeCart cart,
        FakeInventory inventory,
        IPaymentService payments)
        => new(
            cart,
            new FakeCatalog(),
            inventory,
            new FakeShipping(),
            new FakePromotion(),
            payments,
            db,
            Microsoft.Extensions.Logging.Abstractions.NullLogger<CheckoutFacade>.Instance);

    private sealed class FakeCart : ICartService
    {
        public Guid CustomerId { get; } = Guid.NewGuid();
        public bool Cleared { get; private set; }

        public Task<CartDto> GetCartAsync(Guid customerId, CancellationToken ct = default)
            => Task.FromResult(new CartDto(customerId,
                [new CartItemDto(Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"), "ignored", 1m, 2)]));

        public Task ClearAsync(Guid customerId, CancellationToken ct = default)
        {
            Cleared = true;
            return Task.CompletedTask;
        }
    }

    private sealed class FakeCatalog : ICatalogService
    {
        private static readonly ProductDto Product = new(
            Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
            Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc"),
            "Test product",
            10m,
            false);

        public Task<ProductDto?> GetProductAsync(Guid productId, CancellationToken ct = default)
            => Task.FromResult<ProductDto?>(productId == Product.Id ? Product : null);

        public Task<IReadOnlyList<ProductDto>> GetProductsAsync(IEnumerable<Guid> productIds, CancellationToken ct = default)
            => Task.FromResult<IReadOnlyList<ProductDto>>([Product]);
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
            => Task.FromResult(new PromotionResult(0m, 0m, voucherCode));
    }
}
