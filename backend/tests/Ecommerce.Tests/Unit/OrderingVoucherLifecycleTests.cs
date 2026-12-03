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
using Ecommerce.Api.Modules.Promotion;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Entities;
using Ecommerce.Api.Modules.Promotion.Services;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace Ecommerce.Tests.Unit;

public sealed class OrderingVoucherLifecycleTests
{
    [Fact]
    public async Task Checkout_reserves_claim_for_order_and_confirmation_consumes_once()
    {
        await using var fixture = await Fixture.CreateAsync();
        var customerId = Guid.NewGuid();
        var code = await fixture.CreateVoucherAsync(customerId);

        var result = await fixture.CheckoutAsync(customerId, PaymentMethods.CashOnDelivery, code);

        Assert.Equal(code, result.Order.VoucherCode);
        Assert.Equal(5m, result.Order.ItemsDiscount);
        Assert.Equal(result.Order.Id, await fixture.GetOrderIdAsync(customerId, code));
        Assert.Null(await fixture.GetUsedAtAsync(customerId, code));
        var savedVoucher = Assert.Single(
            await fixture.CustomerVouchers.ListAsync(customerId, true, CancellationToken.None));
        Assert.Equal("reserved", savedVoucher.Status);

        await fixture.Orders!.TransitionForAdminAsync(result.Order.Id, OrderStatus.Confirmed);
        await fixture.Orders.TransitionForAdminAsync(result.Order.Id, OrderStatus.Confirmed);

        var usedAt = await fixture.GetUsedAtAsync(customerId, code);
        Assert.NotNull(usedAt);
        Assert.Equal(OrderStatus.Confirmed,
            (await fixture.Orders.GetForCustomerAsync(customerId, result.Order.Id)).Status);

        await using var transaction = await fixture.Db.Database.BeginTransactionAsync();
        Assert.True(await fixture.Vouchers.ConsumeAsync(customerId, result.Order.Id, code));
        await transaction.CommitAsync();
        Assert.Equal(usedAt, await fixture.GetUsedAtAsync(customerId, code));
    }

    [Fact]
    public async Task Checkout_rejects_unclaimed_and_foreign_customer_vouchers()
    {
        await using var fixture = await Fixture.CreateAsync();
        var owner = Guid.NewGuid();
        var otherCustomer = Guid.NewGuid();
        var unclaimedCode = await fixture.CreateVoucherAsync(null);
        var foreignCode = await fixture.CreateVoucherAsync(owner);

        await Assert.ThrowsAsync<ApiException>(() =>
            fixture.CheckoutAsync(otherCustomer, PaymentMethods.CashOnDelivery, unclaimedCode));
        await Assert.ThrowsAsync<ApiException>(() =>
            fixture.CheckoutAsync(otherCustomer, PaymentMethods.CashOnDelivery, foreignCode));

        Assert.Null(await fixture.GetOrderIdAsync(owner, foreignCode));
        Assert.Null(await fixture.GetOrderIdAsync(otherCustomer, unclaimedCode));
    }

    [Theory]
    [InlineData(false, false)]
    [InlineData(true, true)]
    public async Task Checkout_rejects_disabled_or_expired_vouchers(bool isActive, bool expired)
    {
        await using var fixture = await Fixture.CreateAsync();
        var customerId = Guid.NewGuid();
        var code = await fixture.CreateVoucherAsync(
            customerId,
            isActive,
            expired ? DateTimeOffset.UtcNow.AddMinutes(-1) : null);

        await Assert.ThrowsAsync<ApiException>(() =>
            fixture.CheckoutAsync(customerId, PaymentMethods.CashOnDelivery, code));
        Assert.Null(await fixture.GetOrderIdAsync(customerId, code));
    }

    [Fact]
    public async Task Checkout_rejects_claim_reserved_by_another_order()
    {
        await using var fixture = await Fixture.CreateAsync();
        var customerId = Guid.NewGuid();
        var code = await fixture.CreateVoucherAsync(customerId);
        var otherOrderId = Guid.NewGuid();

        await using (var transaction = await fixture.Db.Database.BeginTransactionAsync())
        {
            await fixture.Vouchers.ReserveAsync(customerId, otherOrderId, code, 20m, 5m);
            await transaction.CommitAsync();
        }

        await Assert.ThrowsAsync<ApiException>(() =>
            fixture.CheckoutAsync(customerId, PaymentMethods.CashOnDelivery, code));
        Assert.Equal(otherOrderId, await fixture.GetOrderIdAsync(customerId, code));
        Assert.Empty(await fixture.Db.Set<Order>().ToListAsync());
    }

    [Fact]
    public async Task Cancelling_pending_order_releases_voucher_and_release_is_idempotent()
    {
        await using var fixture = await Fixture.CreateAsync();
        var customerId = Guid.NewGuid();
        var code = await fixture.CreateVoucherAsync(customerId);
        var result = await fixture.CheckoutAsync(customerId, PaymentMethods.CashOnDelivery, code);

        await fixture.Orders!.CancelForCustomerAsync(customerId, result.Order.Id);
        await fixture.Orders.CancelForCustomerAsync(customerId, result.Order.Id);
        Assert.Equal(1, fixture.Inventory!.ReleaseCalls);

        Assert.Null(await fixture.GetOrderIdAsync(customerId, code));
        Assert.Equal(OrderStatus.Cancelled,
            (await fixture.Orders.GetForCustomerAsync(customerId, result.Order.Id)).Status);
        await using var transaction = await fixture.Db.Database.BeginTransactionAsync();
        Assert.True(await fixture.Vouchers.ReleaseAsync(customerId, result.Order.Id, code));
        await transaction.CommitAsync();
        Assert.Null(await fixture.GetUsedAtAsync(customerId, code));
    }

    [Fact]
    public async Task Repeated_online_payment_callback_does_not_consume_before_confirmation()
    {
        await using var fixture = await Fixture.CreateAsync();
        var customerId = Guid.NewGuid();
        var code = await fixture.CreateVoucherAsync(customerId);
        var result = await fixture.CheckoutAsync(customerId, PaymentMethods.Momo, code);
        var callback = new Dictionary<string, string>
        {
            ["orderId"] = result.Order.Id.ToString(),
            ["paid"] = "true",
            ["reference"] = result.PaymentReference!,
        };

        await fixture.Payments!.HandleCallbackAsync(PaymentMethods.Momo, callback);
        await fixture.Payments.HandleCallbackAsync(PaymentMethods.Momo, callback);

        Assert.Equal(result.Order.Id, await fixture.GetOrderIdAsync(customerId, code));
        Assert.Null(await fixture.GetUsedAtAsync(customerId, code));
        Assert.Equal(OrderStatus.Paid,
            (await fixture.Orders!.GetForCustomerAsync(customerId, result.Order.Id)).Status);

        await fixture.Orders.TransitionForAdminAsync(result.Order.Id, OrderStatus.Confirmed);
        Assert.NotNull(await fixture.GetUsedAtAsync(customerId, code));
    }

    [Fact]
    public async Task Payment_setup_failure_cancels_order_and_releases_unconsumed_voucher()
    {
        await using var fixture = await Fixture.CreateAsync();
        var customerId = Guid.NewGuid();
        var code = await fixture.CreateVoucherAsync(customerId);

        await Assert.ThrowsAsync<ApiException>(() =>
            fixture.CheckoutAsync(
                customerId,
                PaymentMethods.CashOnDelivery,
                code,
                new StubPaymentService(new PaymentResult(false, null, null))));

        var order = await fixture.Db.Set<Order>().SingleAsync();
        Assert.Equal(OrderStatus.Cancelled, order.Status);
        Assert.Null(await fixture.GetOrderIdAsync(customerId, code));
        Assert.Null(await fixture.GetUsedAtAsync(customerId, code));
    }

    [Fact]
    public async Task Order_save_failure_rolls_back_voucher_reservation()
    {
        await using var fixture = await Fixture.CreateAsync(failSaves: true);
        var customerId = Guid.NewGuid();
        var code = await fixture.CreateVoucherAsync(customerId);
        fixture.SaveFailure!.Enabled = true;

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            fixture.CheckoutAsync(customerId, PaymentMethods.CashOnDelivery, code));

        Assert.Null(await fixture.GetOrderIdAsync(customerId, code));
        Assert.Empty(await fixture.Db.Set<Order>().ToListAsync());
        Assert.Equal(0, fixture.Inventory!.ReleaseCalls);
    }

    [Fact]
    public async Task Retry_finishes_payment_for_a_committed_order_without_reserving_again()
    {
        await using var fixture = await Fixture.CreateAsync();
        var customerId = Guid.NewGuid();
        var code = await fixture.CreateVoucherAsync(customerId);
        var orderId = Guid.NewGuid();
        var key = Guid.NewGuid();
        await using (var transaction = await fixture.Db.Database.BeginTransactionAsync())
        {
            var promotion = await fixture.Vouchers.ReserveAsync(customerId, orderId, code, 20m, 5m);
            fixture.Db.Add(Order.Create(orderId, customerId, "12 Nguyen Trai", PaymentMethods.Momo,
                20m, 5m, promotion.ItemsDiscount, promotion.ShippingDiscount, [], key, code));
            await fixture.Db.SaveChangesAsync();
            await transaction.CommitAsync();
        }
        fixture.Db.ChangeTracker.Clear();

        var result = await fixture.CheckoutAsync(customerId, PaymentMethods.Momo, code, idempotencyKey: key);
        Assert.Equal(orderId, result.Order.Id);
        Assert.Equal($"mock://momo/pay/{orderId:N}", result.PaymentUrl);
        Assert.Equal(0, fixture.Inventory!.ReserveCalls);
        Assert.Equal(orderId, await fixture.GetOrderIdAsync(customerId, code));
        Assert.Null(await fixture.GetUsedAtAsync(customerId, code));
        Assert.Equal(orderId, (await fixture.CheckoutAsync(
            customerId, PaymentMethods.Momo, code, idempotencyKey: key)).Order.Id);
    }

    [Fact]
    public async Task Checkout_without_voucher_keeps_existing_order_flow()
    {
        await using var fixture = await Fixture.CreateAsync();

        var result = await fixture.CheckoutAsync(Guid.NewGuid(), PaymentMethods.CashOnDelivery, null);

        Assert.Null(result.Order.VoucherCode);
        Assert.Equal(0m, result.Order.ItemsDiscount);
        Assert.Equal(OrderStatus.Pending, result.Order.Status);
    }

    private sealed class Fixture : IAsyncDisposable
    {
        private readonly SqliteConnection _connection;
        private readonly ServiceProvider _provider;
        private readonly AsyncServiceScope _scope;

        private Fixture(
            SqliteConnection connection,
            ServiceProvider provider,
            AsyncServiceScope scope,
            FailOnSaveInterceptor? saveFailure)
        {
            _connection = connection;
            _provider = provider;
            _scope = scope;
            SaveFailure = saveFailure;
            Db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            Vouchers = scope.ServiceProvider.GetRequiredService<ICustomerVoucherCheckout>();
            Promotion = scope.ServiceProvider.GetRequiredService<IPromotionService>();
            CustomerVouchers = scope.ServiceProvider.GetRequiredService<CustomerVoucherService>();
        }

        public AppDbContext Db { get; }
        public ICustomerVoucherCheckout Vouchers { get; }
        public IPromotionService Promotion { get; }
        public CustomerVoucherService CustomerVouchers { get; }
        public OrderService? Orders { get; private set; }
        public PaymentService? Payments { get; private set; }
        public FakeInventory? Inventory { get; private set; }
        public FailOnSaveInterceptor? SaveFailure { get; }

        public static async Task<Fixture> CreateAsync(bool failSaves = false)
        {
            var connection = new SqliteConnection("Data Source=:memory:");
            await connection.OpenAsync();
            var saveFailure = failSaves ? new FailOnSaveInterceptor() : null;
            var services = new ServiceCollection();
            services.AddLogging();
            services.AddDbContext<AppDbContext>(options =>
            {
                options.UseSqlite(connection);
                if (saveFailure is not null) options.AddInterceptors(saveFailure);
            });
            services.AddPromotionModule(new ConfigurationBuilder().Build());
            var provider = services.BuildServiceProvider();
            var scope = provider.CreateAsyncScope();
            var fixture = new Fixture(connection, provider, scope, saveFailure);
            await fixture.Db.Database.EnsureCreatedAsync();
            return fixture;
        }

        public async Task<string> CreateVoucherAsync(
            Guid? claimedBy,
            bool isActive = true,
            DateTimeOffset? expiresAt = null)
        {
            var code = $"TEST-{Guid.NewGuid():N}".ToUpperInvariant();
            var voucher = new Voucher(code);
            voucher.Update(new VoucherRequest
            {
                Kind = VoucherDiscountKind.Fixed,
                Value = 5m,
                MinimumSubtotal = 0m,
                IsActive = isActive,
                ExpiresAt = expiresAt,
            });
            Db.Add(voucher);
            if (claimedBy is Guid customerId)
                Db.Add(new CustomerVoucher(customerId, code, DateTimeOffset.UtcNow));
            await Db.SaveChangesAsync();
            return code;
        }

        public async Task<CheckoutResponse> CheckoutAsync(
            Guid customerId,
            string paymentMethod,
            string? voucherCode,
            IPaymentService? paymentOverride = null,
            Guid? idempotencyKey = null)
        {
            Inventory = new FakeInventory();
            Orders = new OrderService(
                Db,
                Inventory,
                Vouchers,
                NullLogger<OrderService>.Instance);
            Payments = new PaymentService([new CodProvider(), new MomoProvider()], Orders);
            var checkout = new CheckoutFacade(
                new FakeCart(),
                new FakeCatalog(),
                Inventory,
                new FakeShipping(),
                Promotion,
                Vouchers,
                paymentOverride ?? Payments,
                Db,
                NullLogger<CheckoutFacade>.Instance);
            return await checkout.CheckoutAsync(customerId, new CheckoutRequest
            {
                Address = "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
                PaymentMethod = paymentMethod,
                VoucherCode = voucherCode,
            }, idempotencyKey?.ToString());
        }

        public Task<Guid?> GetOrderIdAsync(Guid customerId, string code)
            => Db.Set<CustomerVoucher>().AsNoTracking()
                .Where(claim => claim.CustomerId == customerId && claim.VoucherCode == code)
                .Select(claim => claim.OrderId)
                .SingleOrDefaultAsync();

        public Task<DateTimeOffset?> GetUsedAtAsync(Guid customerId, string code)
            => Db.Set<CustomerVoucher>().AsNoTracking()
                .Where(claim => claim.CustomerId == customerId && claim.VoucherCode == code)
                .Select(claim => claim.UsedAt)
                .SingleOrDefaultAsync();

        public async ValueTask DisposeAsync()
        {
            await _scope.DisposeAsync();
            await _provider.DisposeAsync();
            await _connection.DisposeAsync();
        }
    }

    private sealed class FakeCart : ICartService
    {
        private static readonly Guid ProductId = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");

        public Task<CartDto> GetCartAsync(Guid customerId, CancellationToken ct = default)
            => Task.FromResult(new CartDto(customerId,
                [new CartItemDto(ProductId, "Test product", 10m, 2)]));

        public Task ClearAsync(Guid customerId, CancellationToken ct = default) => Task.CompletedTask;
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
        public int ReleaseCalls { get; private set; }
        public int ReserveCalls { get; private set; }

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

    private sealed class StubPaymentService(PaymentResult result) : IPaymentService
    {
        public Task<PaymentResult> CreatePaymentAsync(PaymentRequest request, CancellationToken ct = default)
            => Task.FromResult(result);

        public Task HandleCallbackAsync(
            string method,
            IDictionary<string, string> data,
            CancellationToken ct = default)
            => Task.CompletedTask;
    }

    private sealed class FailOnSaveInterceptor : SaveChangesInterceptor
    {
        public bool Enabled { get; set; }

        public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
            DbContextEventData eventData,
            InterceptionResult<int> result,
            CancellationToken cancellationToken = default)
            => Enabled
                ? ValueTask.FromException<InterceptionResult<int>>(new InvalidOperationException("Simulated order persistence failure."))
                : ValueTask.FromResult(result);
    }
}
