using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Ordering.Entities;
using Ecommerce.Api.Modules.Ordering.Services;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Tests.Unit;

/// <summary>PurchaseVerifier (Ordering) trả lời "khách đã mua sản phẩm này chưa" cho module Review.</summary>
public class PurchaseVerifierTests
{
    private static AppDbContext NewDb() => new(new DbContextOptionsBuilder<AppDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    private static Order NewOrder(Guid customer, Guid product)
        => Order.Create(Guid.NewGuid(), customer, "12 Nguyen Hue", "COD", 100, 0, 0, 0,
            [OrderLine.Create(product, Guid.NewGuid(), "SP", 100, 1)]);

    [Fact]
    public async Task Pending_order_does_not_count()
    {
        await using var db = NewDb();
        var (c, p) = (Guid.NewGuid(), Guid.NewGuid());
        db.Add(NewOrder(c, p));
        await db.SaveChangesAsync();

        Assert.False(await new PurchaseVerifier(db).HasPurchasedAsync(c, p, deliveredOnly: false));
    }

    [Fact]
    public async Task Paid_order_counts_only_when_delivery_is_not_required()
    {
        await using var db = NewDb();
        var (c, p) = (Guid.NewGuid(), Guid.NewGuid());
        var order = NewOrder(c, p);
        order.Pay("ref");
        db.Add(order);
        await db.SaveChangesAsync();

        var v = new PurchaseVerifier(db);
        Assert.True(await v.HasPurchasedAsync(c, p, deliveredOnly: false));
        Assert.False(await v.HasPurchasedAsync(c, p, deliveredOnly: true));
    }

    [Fact]
    public async Task Other_customer_or_other_product_does_not_count()
    {
        await using var db = NewDb();
        var (c, p) = (Guid.NewGuid(), Guid.NewGuid());
        var order = NewOrder(c, p);
        order.Pay("ref");
        db.Add(order);
        await db.SaveChangesAsync();

        var v = new PurchaseVerifier(db);
        Assert.False(await v.HasPurchasedAsync(Guid.NewGuid(), p, false));
        Assert.False(await v.HasPurchasedAsync(c, Guid.NewGuid(), false));
    }
}
