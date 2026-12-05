namespace Ecommerce.Api.Common.Events;

public abstract record DomainEvent
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public DateTime OccurredAt { get; init; } = DateTime.UtcNow;
}

public interface IEventHandler<in TEvent> where TEvent : DomainEvent
{
    Task HandleAsync(TEvent e, CancellationToken ct);
}

public interface IEventBus
{
    Task PublishAsync(DomainEvent e, CancellationToken ct = default);
}

public abstract class AggregateRoot
{
    private readonly List<DomainEvent> _events = [];
    [System.ComponentModel.DataAnnotations.Schema.NotMapped]
    public IReadOnlyList<DomainEvent> DomainEvents => _events;
    protected void Raise(DomainEvent e) => _events.Add(e);
    public void ClearEvents() => _events.Clear();
}
