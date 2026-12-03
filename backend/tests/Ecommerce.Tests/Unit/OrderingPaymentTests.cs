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
using Microsoft.Extensions.Logging.Abstractions;

namespace Ecommerce.Tests.Unit;

public sealed class OrderingPaymentTests
{
    [Fact]
    public async Task Checkout_creates_pending_cod_order_and_clears_cart()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var cart = new FakeCart();
        var orderService = CreateOrderService(db, inventory);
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
    public async Task Checkout_retries_with_same_idempotency_key_return_existing_order()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var cart = new FakeCart();
        var checkout = CreateCheckout(
            db,
            cart,
            inventory,
            CreatePaymentService(CreateOrderService(db, inventory)));
        var key = Guid.NewGuid().ToString();
        var request = new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.CashOnDelivery,
        };

        var first = await checkout.CheckoutAsync(cart.CustomerId, request, idempotencyKey: key);
        var retry = await checkout.CheckoutAsync(cart.CustomerId, request, idempotencyKey: key);

        Assert.Equal(first.Order.Id, retry.Order.Id);
        Assert.Single(await db.Set<Order>().ToListAsync());
        Assert.Equal(1, inventory.ReserveCalls);
    }

    [Fact]
    public void Order_placed_event_is_deferred_until_payment_setup_succeeds()
    {
        var order = CreateOrder(PaymentMethods.CashOnDelivery);

        Assert.Empty(order.DomainEvents);

        order.MarkPlaced();

        Assert.IsType<OrderPlacedEvent>(Assert.Single(order.DomainEvents));
    }

    [Fact]
    public async Task Repeated_momo_callback_marks_order_paid_only_once()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var cart = new FakeCart();
        var orderService = CreateOrderService(db, inventory);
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
        callback["reference"] = "MOMO-different-reference";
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
        var orderService = CreateOrderService(db, inventory);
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
    public async Task Shipment_tracking_id_is_persisted_and_same_provider_result_is_idempotent()
    {
        var db = CreateDb();
        var order = Order.Create(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethods.CashOnDelivery,
            10m,
            0m,
            0m,
            0m,
            [
                OrderLine.Create(
                    Guid.NewGuid(),
                    Guid.NewGuid(),
                    "Product",
                    10m,
                    1),
            ]);
        db.Set<Order>().Add(order);
        await db.SaveChangesAsync();
        var service = CreateOrderService(db, new FakeInventory());

        await service.SetTrackingIdAsync(order.Id, "MOCK-tracking-123");
        await service.SetTrackingIdAsync(order.Id, "MOCK-tracking-123");

        var response = await service.GetForCustomerAsync(order.CustomerId, order.Id);
        Assert.Equal("MOCK-tracking-123", response.TrackingId);
        Assert.Equal("Product", Assert.Single(response.Items).ProductName);
        Assert.Equal(1, (await db.Set<Order>().SingleAsync()).Version);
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
        var service = CreateOrderService(db, new FakeInventory());

        var sellerPage = await service.ListForSellerAsync(sellerA, new OrderListQuery());
        var error = await Assert.ThrowsAsync<ApiException>(
            () => service.TransitionForSellerAsync(sellerA, order.Id, OrderStatus.Confirmed));

        var visibleOrder = Assert.Single(sellerPage.Data);
        var visibleLine = Assert.Single(visibleOrder.Items);
        Assert.Equal(productA, visibleLine.ProductId);
        Assert.Equal(10m, visibleOrder.SellerSubtotal);
        Assert.Equal(StatusCodes.Status403Forbidden, error.StatusCode);
    }

    [Fact]
    public void Pending_momo_order_cannot_be_confirmed_before_payment()
    {
        var order = CreateOrder(PaymentMethods.Momo);

        var error = Assert.Throws<ApiException>(() => order.Confirm());

        Assert.Equal(StatusCodes.Status400BadRequest, error.StatusCode);
        Assert.Equal(OrderStatus.Pending, order.Status);
    }

    [Fact]
    public void Pending_cod_order_can_be_confirmed()
    {
        var order = CreateOrder(PaymentMethods.CashOnDelivery);

        order.Confirm();

        Assert.Equal(OrderStatus.Confirmed, order.Status);
    }

    [Fact]
    public async Task Cancel_releases_stock_before_persisting_and_can_be_retried_if_release_fails()
    {
        var db = CreateDb();
        var inventory = new FakeInventory { ReleaseFailuresRemaining = 1 };
        var customerId = Guid.NewGuid();
        var order = CreateOrder(PaymentMethods.CashOnDelivery, customerId);
        db.Set<Order>().Add(order);
        await db.SaveChangesAsync();
        var service = CreateOrderService(db, inventory);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.CancelForCustomerAsync(customerId, order.Id));
        Assert.Equal(OrderStatus.Pending,
            (await service.GetForCustomerAsync(customerId, order.Id)).Status);

        await service.CancelForCustomerAsync(customerId, order.Id);
        Assert.Equal(OrderStatus.Cancelled,
            (await service.GetForCustomerAsync(customerId, order.Id)).Status);
        Assert.Equal(2, inventory.ReleaseCalls);
    }

    [Fact]
    public async Task Cancelled_order_callback_is_ignored_for_manual_reconciliation()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var customerId = Guid.NewGuid();
        var order = CreateOrder(PaymentMethods.Momo, customerId);
        order.Cancel();
        db.Set<Order>().Add(order);
        await db.SaveChangesAsync();
        var service = CreateOrderService(db, inventory);

        var changed = await service.MarkPaidAsync(
            order.Id, PaymentMethods.Momo, "late-payment-reference");

        Assert.False(changed);
        Assert.Equal(OrderStatus.Cancelled,
            (await service.GetForCustomerAsync(customerId, order.Id)).Status);
    }

    [Fact]
    public async Task Callback_method_must_match_the_order_payment_method()
    {
        var db = CreateDb();
        var order = CreateOrder(PaymentMethods.CashOnDelivery);
        db.Set<Order>().Add(order);
        await db.SaveChangesAsync();
        var service = CreateOrderService(db, new FakeInventory());

        var changed = await service.MarkPaidAsync(
            order.Id, PaymentMethods.Momo, "forged-method-reference");

        Assert.False(changed);
        Assert.Equal(OrderStatus.Pending,
            (await service.GetForCustomerAsync(order.CustomerId, order.Id)).Status);
    }

    [Fact]
    public async Task Zero_total_checkout_skips_provider_and_settles_without_payment()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var cart = new FakeCart();
        var orderService = CreateOrderService(db, inventory);
        var paymentService = CreatePaymentService(orderService);
        var checkout = CreateCheckout(db, cart, inventory, paymentService, itemDiscount: 20m, shippingDiscount: 5m);

        var result = await checkout.CheckoutAsync(cart.CustomerId, new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.Momo,
        });

        Assert.Equal(0m, result.Order.Total);
        Assert.Equal(OrderStatus.Paid, result.Order.Status);
        Assert.Equal("NO_PAYMENT_REQUIRED", result.PaymentReference);
        Assert.Null(result.PaymentUrl);
    }

    [Fact]
    public async Task Cart_clear_failure_does_not_turn_successful_checkout_into_an_error()
    {
        var db = CreateDb();
        var inventory = new FakeInventory();
        var cart = new FakeCart { ThrowOnClear = true };
        var orderService = CreateOrderService(db, inventory);
        var checkout = CreateCheckout(db, cart, inventory, CreatePaymentService(orderService));

        var result = await checkout.CheckoutAsync(cart.CustomerId, new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.CashOnDelivery,
        });

        Assert.Equal(OrderStatus.Pending, result.Order.Status);
        Assert.Single(await db.Set<Order>().ToListAsync());
    }

    [Fact]
    public void Mock_callback_is_disabled_outside_development_and_mock_mode()
    {
        Assert.True(MockPaymentCallbackPolicy.IsEnabled("Mock", isDevelopment: true));
        Assert.False(MockPaymentCallbackPolicy.IsEnabled("Production", isDevelopment: true));
        Assert.False(MockPaymentCallbackPolicy.IsEnabled("Mock", isDevelopment: false));
    }

    [Fact]
    public async Task Checkout_with_variant_uses_variant_price_reserves_variant_stock_and_releases_on_cancel()
    {
        var db = CreateDb();
        var productId = Guid.NewGuid();
        var sellerId = Guid.NewGuid();
        var variantA = Guid.NewGuid();
        var variantB = Guid.NewGuid();
        var product = new ProductDto(
            productId,
            sellerId,
            Guid.NewGuid(),
            "Áo thun biến thể",
            10m,
            false,
            [
                new ProductVariantDto(variantA, productId, "AT-M", 15m, new Dictionary<string, string> { ["Size"] = "M" }),
                new ProductVariantDto(variantB, productId, "AT-L-DO", 25m, new Dictionary<string, string> { ["Size"] = "L", ["Màu"] = "Đỏ" }),
            ]);

        var inventory = new FakeInventory();
        var cart = new FakeCart { ItemsOverride = [new CartItemDto(productId, "stale", 1m, 2, variantB)] };
        var orderService = CreateOrderService(db, inventory);
        var checkout = CreateCheckout(db, cart, inventory, CreatePaymentService(orderService), catalogOverride: new FakeCatalog(product));

        var result = await checkout.CheckoutAsync(cart.CustomerId, new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.CashOnDelivery,
        });

        var line = Assert.Single(result.Order.Items);
        Assert.Equal(variantB, line.VariantId);
        Assert.Equal("Size: L · Màu: Đỏ", line.VariantLabel);
        Assert.Equal(25m, line.UnitPrice);
        Assert.Equal(50m, result.Order.Subtotal);

        var reserved = Assert.Single(inventory.LastReservedLines);
        Assert.Equal(productId, reserved.ProductId);
        Assert.Equal(variantB, reserved.VariantId);
        Assert.Equal(2, reserved.Quantity);

        await orderService.CancelForCustomerAsync(cart.CustomerId, result.Order.Id);
        var released = Assert.Single(inventory.LastReleasedLines);
        Assert.Equal(productId, released.ProductId);
        Assert.Equal(variantB, released.VariantId);
        Assert.Equal(2, released.Quantity);
    }

    [Fact]
    public async Task Checkout_rejects_missing_or_unknown_variant_for_variant_product()
    {
        var db = CreateDb();
        var productId = Guid.NewGuid();
        var variantId = Guid.NewGuid();
        var product = new ProductDto(
            productId,
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Áo biến thể",
            10m,
            false,
            [new ProductVariantDto(variantId, productId, "SKU-1", 12m, new Dictionary<string, string> { ["Size"] = "M" })]);

        var inventory = new FakeInventory();
        var orderService = CreateOrderService(db, inventory);
        var payments = CreatePaymentService(orderService);

        var missingVariantCart = new FakeCart { ItemsOverride = [new CartItemDto(productId, "stale", 10m, 1, null)] };
        var missingCheckout = CreateCheckout(db, missingVariantCart, inventory, payments, catalogOverride: new FakeCatalog(product));
        var errMissing = await Assert.ThrowsAsync<ApiException>(() => missingCheckout.CheckoutAsync(missingVariantCart.CustomerId, new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.CashOnDelivery,
        }));
        Assert.Equal(StatusCodes.Status422UnprocessableEntity, errMissing.StatusCode);

        var badVariantCart = new FakeCart { ItemsOverride = [new CartItemDto(productId, "stale", 10m, 1, Guid.NewGuid())] };
        var badCheckout = CreateCheckout(db, badVariantCart, inventory, payments, catalogOverride: new FakeCatalog(product));
        var errBad = await Assert.ThrowsAsync<ApiException>(() => badCheckout.CheckoutAsync(badVariantCart.CustomerId, new CheckoutRequest
        {
            Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethod = PaymentMethods.CashOnDelivery,
        }));
        Assert.Equal(StatusCodes.Status404NotFound, errBad.StatusCode);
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

    private static OrderService CreateOrderService(AppDbContext db, FakeInventory inventory)
        => new(db, inventory, new FakeCustomerVoucherCheckout(new FakePromotion()), NullLogger<OrderService>.Instance);

    private static Order CreateOrder(string paymentMethod, Guid? customerId = null)
    {
        var sellerId = Guid.NewGuid();
        return Order.Create(
            Guid.NewGuid(),
            customerId ?? Guid.NewGuid(),
            "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            paymentMethod,
            10m,
            0m,
            0m,
            0m,
            [OrderLine.Create(Guid.NewGuid(), sellerId, "Test product", 10m, 1)]);
    }

    private static CheckoutFacade CreateCheckout(
        AppDbContext db,
        FakeCart cart,
        FakeInventory inventory,
        IPaymentService payments,
        decimal itemDiscount = 0m,
        decimal shippingDiscount = 0m,
        ICatalogService? catalogOverride = null)
        => new(
            cart,
            catalogOverride ?? new FakeCatalog(),
            inventory,
            new FakeShipping(),
            new FakePromotion(itemDiscount, shippingDiscount),
            new FakeCustomerVoucherCheckout(new FakePromotion(itemDiscount, shippingDiscount)),
            payments,
            db,
            Microsoft.Extensions.Logging.Abstractions.NullLogger<CheckoutFacade>.Instance);

    private sealed class FakeCart : ICartService
    {
        public Guid CustomerId { get; } = Guid.NewGuid();
        public bool Cleared { get; private set; }
        public bool ThrowOnClear { get; init; }
        public IReadOnlyList<CartItemDto>? ItemsOverride { get; init; }

        public Task<CartDto> GetCartAsync(Guid customerId, CancellationToken ct = default)
            => Task.FromResult(new CartDto(customerId,
                ItemsOverride ?? [new CartItemDto(Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"), "ignored", 1m, 2)]));

        public Task ClearAsync(Guid customerId, CancellationToken ct = default)
        {
            if (ThrowOnClear)
                throw new InvalidOperationException("Cart service unavailable.");

            Cleared = true;
            return Task.CompletedTask;
        }
    }

    private sealed class FakeCatalog(ProductDto? customProduct = null) : ICatalogService
    {
        private static readonly ProductDto DefaultProduct = new(
            Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
            Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc"),
            "Test product",
            10m,
            false);

        private ProductDto Product => customProduct ?? DefaultProduct;

        public Task<ProductDto?> GetProductAsync(Guid productId, CancellationToken ct = default)
            => Task.FromResult<ProductDto?>(productId == Product.Id ? Product : null);

        public Task<IReadOnlyList<ProductDto>> GetProductsAsync(IEnumerable<Guid> productIds, CancellationToken ct = default)
            => Task.FromResult<IReadOnlyList<ProductDto>>([Product]);
    }

    private sealed class FakeInventory : IInventoryService
    {
        public int ReserveCalls { get; private set; }
        public int ReleaseCalls { get; private set; }
        public int ReleaseFailuresRemaining { get; set; }
        public IReadOnlyList<StockLine> LastReservedLines { get; private set; } = [];
        public IReadOnlyList<StockLine> LastReleasedLines { get; private set; } = [];

        public Task<bool> TryReserveAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
        {
            ReserveCalls++;
            LastReservedLines = lines;
            return Task.FromResult(true);
        }

        public Task ReleaseAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
        {
            ReleaseCalls++;
            LastReleasedLines = lines;
            if (ReleaseFailuresRemaining > 0)
            {
                ReleaseFailuresRemaining--;
                throw new InvalidOperationException("Inventory service unavailable.");
            }

            return Task.CompletedTask;
        }
    }

    private sealed class FakeShipping : IShippingService
    {
        public Task<ShippingQuote> QuoteAsync(ShipmentRequest request, CancellationToken ct = default)
            => Task.FromResult(new ShippingQuote(5m, 3));
    }

    private sealed class FakePromotion(decimal itemDiscount = 0m, decimal shippingDiscount = 0m) : IPromotionService
    {
        public Task<PromotionResult> ApplyAsync(
            string? voucherCode, decimal subtotal, decimal shippingFee, CancellationToken ct = default)
            => Task.FromResult(new PromotionResult(subtotal, shippingFee, itemDiscount, shippingDiscount, voucherCode));
    }

    private sealed class FakeCustomerVoucherCheckout(IPromotionService promotion) : ICustomerVoucherCheckout
    {
        public Task<PromotionResult> ReserveAsync(
            Guid customerId,
            Guid orderId,
            string voucherCode,
            decimal subtotal,
            decimal shippingFee,
            CancellationToken ct = default)
            => promotion.ApplyAsync(voucherCode, subtotal, shippingFee, ct);

        public Task<bool> ConsumeAsync(
            Guid customerId,
            Guid orderId,
            string voucherCode,
            CancellationToken ct = default)
            => Task.FromResult(true);

        public Task<bool> ReleaseAsync(
            Guid customerId,
            Guid orderId,
            string voucherCode,
            CancellationToken ct = default)
            => Task.FromResult(true);
    }
}
