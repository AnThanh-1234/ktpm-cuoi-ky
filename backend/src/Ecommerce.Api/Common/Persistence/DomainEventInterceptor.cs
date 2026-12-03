using Ecommerce.Api.Common.Events;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Ecommerce.Api.Common.Persistence;

/// <summary>Gom event từ các AggregateRoot và phát sau khi transaction chứa thay đổi commit.</summary>
public sealed class DomainEventInterceptor(IEventBus bus) : SaveChangesInterceptor
{
    private readonly List<DomainEvent> _pending = [];

    private void Collect(DbContext? db)
    {
        if (db is null) return;
        foreach (var root in db.ChangeTracker.Entries<AggregateRoot>().Select(x => x.Entity).ToList())
        {
            _pending.AddRange(root.DomainEvents);
            root.ClearEvents();
        }
    }

    public override InterceptionResult<int> SavingChanges(DbContextEventData e, InterceptionResult<int> r)
    { Collect(e.Context); return r; }

    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData e, InterceptionResult<int> r, CancellationToken ct = default)
    { Collect(e.Context); return ValueTask.FromResult(r); }

    public override int SavedChanges(SaveChangesCompletedEventData e, int result)
    {
        if (e.Context?.Database.CurrentTransaction is null)
            PublishPendingAsync(CancellationToken.None).GetAwaiter().GetResult();
        return result;
    }

    public override async ValueTask<int> SavedChangesAsync(
        SaveChangesCompletedEventData e, int result, CancellationToken ct = default)
    {
        if (e.Context?.Database.CurrentTransaction is null)
            await PublishPendingAsync(ct);
        return result;
    }

    public override void SaveChangesFailed(DbContextErrorEventData e) => _pending.Clear();

    public override Task SaveChangesFailedAsync(DbContextErrorEventData e, CancellationToken ct = default)
    { _pending.Clear(); return Task.CompletedTask; }

    internal void ClearPending() => _pending.Clear();

    internal async Task PublishPendingAsync(CancellationToken ct)
    {
        var events = _pending.ToArray();
        _pending.Clear();
        foreach (var ev in events) await bus.PublishAsync(ev, ct);
    }
}
