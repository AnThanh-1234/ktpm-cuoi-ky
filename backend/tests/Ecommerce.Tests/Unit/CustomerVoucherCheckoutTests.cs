using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Ecommerce.Tests.Unit;

public sealed class CustomerVoucherCheckoutTests
{
    [Fact]
    public async Task Reservation_consumption_rollback_and_retry_follow_order_ownership()
    {
        var postgres = Environment.GetEnvironmentVariable("CART_PROMOTION_TEST_POSTGRES");
        if (postgres is not null && !new NpgsqlConnectionStringBuilder(postgres).Database!.StartsWith("ecommerce_cart_pr15_test"))
            throw new InvalidOperationException("Use the isolated PR #15 database.");
        await using var sqlite = new SqliteConnection("Data Source=:memory:");
        if (postgres is null) await sqlite.OpenAsync();
        var services = new ServiceCollection();
        services.AddDbContext<AppDbContext>(options =>
        {
            if (postgres is null) options.UseSqlite(sqlite);
            else options.UseNpgsql(postgres);
        });
        services.AddPromotionModule(new ConfigurationBuilder().Build());
        await using var provider = services.BuildServiceProvider();
        var customer = Guid.NewGuid();
        var order = Guid.NewGuid();
        var anotherOrder = Guid.NewGuid();
        var code = $"PR15-{Guid.NewGuid():N}".ToUpperInvariant();
        await using var setup = provider.CreateAsyncScope();
        var db = setup.ServiceProvider.GetRequiredService<AppDbContext>();
        if (postgres is null) await db.Database.EnsureCreatedAsync();
        var voucher = new Voucher(code);
        voucher.Update(new VoucherRequest { Kind = VoucherDiscountKind.Fixed, Value = 10 });
        db.AddRange(voucher, new CustomerVoucher(customer, code, DateTimeOffset.UtcNow));
        await db.SaveChangesAsync();

        async Task<T> InOrderTransaction<T>(Func<ICustomerVoucherCheckout, Task<T>> action, bool commit = true)
        {
            await using var scope = provider.CreateAsyncScope();
            var scoped = scope.ServiceProvider;
            await using var tx = await scoped.GetRequiredService<AppDbContext>().Database.BeginTransactionAsync();
            var result = await action(scoped.GetRequiredService<ICustomerVoucherCheckout>());
            if (commit) await tx.CommitAsync();
            return result;
        }

        await Assert.ThrowsAsync<ApiException>(() =>
            InOrderTransaction(s => s.ReserveAsync(Guid.NewGuid(), order, code, 100, 20)));
        await InOrderTransaction(s => s.ReserveAsync(customer, anotherOrder, code, 100, 20), commit: false);
        Assert.Equal(10, (await InOrderTransaction(s => s.ReserveAsync(customer, order, code, 100, 20))).ItemsDiscount);
        await Assert.ThrowsAsync<ApiException>(() =>
            InOrderTransaction(s => s.ReserveAsync(customer, anotherOrder, code, 100, 20)));
        Assert.False(await InOrderTransaction(s => s.ConsumeAsync(customer, anotherOrder, code)));
        Assert.True(await InOrderTransaction(s => s.ReleaseAsync(customer, order, code)));
        Assert.True(await InOrderTransaction(s => s.ReleaseAsync(customer, order, code)));
        Assert.False(await InOrderTransaction(s => s.ConsumeAsync(customer, order, code)));
        await InOrderTransaction(s => s.ReserveAsync(customer, order, code, 100, 20));
        await InOrderTransaction(s => s.ConsumeAsync(customer, order, code), commit: false);
        Assert.Null(await db.Set<CustomerVoucher>().AsNoTracking().Where(v => v.VoucherCode == code)
            .Select(v => v.UsedAt).SingleAsync());
        if (postgres is not null)
        {
            var callbacks = await Task.WhenAll(Enumerable.Range(0, 8)
                .Select(_ => InOrderTransaction(s => s.ConsumeAsync(customer, order, code))));
            Assert.All(callbacks, result => Assert.True(result));
        }
        else Assert.True(await InOrderTransaction(s => s.ConsumeAsync(customer, order, code)));
        var usedAt = await db.Set<CustomerVoucher>().AsNoTracking().Where(v => v.VoucherCode == code)
            .Select(v => v.UsedAt).SingleAsync();
        Assert.NotNull(usedAt);
        Assert.True(await InOrderTransaction(s => s.ConsumeAsync(customer, order, code)));
        Assert.Equal(usedAt, await db.Set<CustomerVoucher>().AsNoTracking().Where(v => v.VoucherCode == code)
            .Select(v => v.UsedAt).SingleAsync());
        Assert.False(await InOrderTransaction(s => s.ReleaseAsync(customer, order, code)));
        await Assert.ThrowsAsync<ApiException>(() =>
            InOrderTransaction(s => s.ReserveAsync(customer, anotherOrder, code, 100, 20)));
    }
}
