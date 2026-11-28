namespace Ecommerce.Api.Common.Events;

/// <summary>Base của mọi sự kiện miền. Các module khai báo event cụ thể trong Contracts/ của mình.</summary>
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

/// <summary>Entity nào phát event thì kế thừa lớp này; event được gom và phát SAU khi commit.</summary>
public abstract class AggregateRoot
{
    private readonly List<DomainEvent> _events = [];
    [System.ComponentModel.DataAnnotations.Schema.NotMapped]   // tránh EF coi event là entity
    public IReadOnlyList<DomainEvent> DomainEvents => _events;
    protected void Raise(DomainEvent e) => _events.Add(e);
    public void ClearEvents() => _events.Clear();
}
