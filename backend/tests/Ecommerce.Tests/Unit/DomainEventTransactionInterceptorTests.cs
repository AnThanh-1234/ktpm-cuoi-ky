using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Ordering.Entities;
using Ecommerce.Api.Modules.Payment.Contracts;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Tests.Unit;

public sealed class DomainEventTransactionInterceptorTests
{
    [Fact]
    public async Task Domain_events_are_published_after_commit_and_discarded_on_rollback()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var bus = new RecordingEventBus();
        var saveInterceptor = new DomainEventInterceptor(bus);
        var transactionInterceptor = new DomainEventTransactionInterceptor(saveInterceptor);
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(connection)
            .AddInterceptors(saveInterceptor, transactionInterceptor)
            .Options;
        await using var db = new AppDbContext(options);
        await db.Database.EnsureCreatedAsync();

        var committedOrder = CreateCodOrder();
        db.Add(committedOrder);
        await db.SaveChangesAsync();
        await using (var transaction = await db.Database.BeginTransactionAsync())
        {
            committedOrder.Confirm();
            await db.SaveChangesAsync();
            Assert.Empty(bus.Events);
            await transaction.CommitAsync();
        }
        Assert.Single(bus.Events);

        var rolledBackOrder = CreateCodOrder();
        db.Add(rolledBackOrder);
        await db.SaveChangesAsync();
        await using (var transaction = await db.Database.BeginTransactionAsync())
        {
            rolledBackOrder.Confirm();
            await db.SaveChangesAsync();
            Assert.Single(bus.Events);
            await transaction.RollbackAsync();
        }
        Assert.Single(bus.Events);
        Assert.Equal(OrderStatus.Pending,
            await db.Set<Order>().Where(order => order.Id == rolledBackOrder.Id)
                .Select(order => order.Status).SingleAsync());
    }

    private static Order CreateCodOrder()
        => Order.Create(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "12 Nguyen Trai, Quan 1, TP Ho Chi Minh",
            PaymentMethods.CashOnDelivery,
            10m,
            0m,
            0m,
            0m,
            [OrderLine.Create(Guid.NewGuid(), Guid.NewGuid(), "Test product", 10m, 1)]);

    private sealed class RecordingEventBus : IEventBus
    {
        public List<DomainEvent> Events { get; } = [];

        public Task PublishAsync(DomainEvent e, CancellationToken ct = default)
        {
            Events.Add(e);
            return Task.CompletedTask;
        }
    }
}
