using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace Ecommerce.Tests.Unit;

public class EventBusTests
{
    public record PingEvent(string Text) : DomainEvent;

    public class Recorder { public List<string> Log { get; } = []; }

    public class PingHandlerA(Recorder r) : IEventHandler<PingEvent>
    {
        public Task HandleAsync(PingEvent e, CancellationToken ct) { r.Log.Add("A:" + e.Text); return Task.CompletedTask; }
    }

    public class PingHandlerB(Recorder r) : IEventHandler<PingEvent>
    {
        public Task HandleAsync(PingEvent e, CancellationToken ct) { r.Log.Add("B:" + e.Text); return Task.CompletedTask; }
    }

    public class ThrowingHandler : IEventHandler<PingEvent>
    {
        public Task HandleAsync(PingEvent e, CancellationToken ct) => throw new InvalidOperationException("boom");
    }

    private static ServiceProvider Build(Action<IServiceCollection> configure)
    {
        var s = new ServiceCollection();
        s.AddLogging();
        s.AddSingleton<Recorder>();
        s.AddEventBus();
        configure(s);
        return s.BuildServiceProvider();
    }

    [Fact]
    public async Task Publish_calls_every_handler_of_the_event_type()
    {
        using var sp = Build(s => s
            .AddScoped<IEventHandler<PingEvent>, PingHandlerA>()
            .AddScoped<IEventHandler<PingEvent>, PingHandlerB>());

        await sp.GetRequiredService<IEventBus>().PublishAsync(new PingEvent("hi"));

        Assert.Equal(["A:hi", "B:hi"], sp.GetRequiredService<Recorder>().Log);
    }

    [Fact]
    public async Task Failing_handler_does_not_block_the_others()
    {
        using var sp = Build(s => s
            .AddScoped<IEventHandler<PingEvent>, ThrowingHandler>()
            .AddScoped<IEventHandler<PingEvent>, PingHandlerA>());

        await sp.GetRequiredService<IEventBus>().PublishAsync(new PingEvent("x"));

        Assert.Equal(["A:x"], sp.GetRequiredService<Recorder>().Log);
    }

    [Fact]
    public async Task Publish_without_handlers_is_a_noop()
    {
        using var sp = Build(_ => { });
        await sp.GetRequiredService<IEventBus>().PublishAsync(new PingEvent("nobody"));
    }

    // --- DomainEventInterceptor: event chỉ phát sau khi SaveChanges commit ---
    public class Item : AggregateRoot
    {
        public int Id { get; set; }
        public void Touch() => Raise(new PingEvent("saved"));
    }

    public class TestDb(DbContextOptions<TestDb> o) : DbContext(o)
    {
        public DbSet<Item> Items => Set<Item>();
    }

    [Fact]
    public async Task Interceptor_publishes_events_after_save()
    {
        var s = new ServiceCollection();
        s.AddLogging();
        s.AddSingleton<Recorder>();
        s.AddEventBus();
        s.AddScoped<IEventHandler<PingEvent>, PingHandlerA>();
        s.AddScoped<DomainEventInterceptor>();
        s.AddDbContext<TestDb>((sp, o) => o
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .AddInterceptors(sp.GetRequiredService<DomainEventInterceptor>()));
        using var sp = s.BuildServiceProvider();
        using var scope = sp.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<TestDb>();
        var rec = sp.GetRequiredService<Recorder>();

        var item = new Item();
        item.Touch();
        db.Items.Add(item);
        Assert.Empty(rec.Log);                 // chưa commit thì chưa phát

        await db.SaveChangesAsync();
        Assert.Equal(["A:saved"], rec.Log);    // commit xong mới phát
        Assert.Empty(item.DomainEvents);       // đã dọn, không phát lặp

        await db.SaveChangesAsync();
        Assert.Single(rec.Log);
    }
}
