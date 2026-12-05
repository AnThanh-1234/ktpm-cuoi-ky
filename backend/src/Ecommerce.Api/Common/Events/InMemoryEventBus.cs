using System.Collections.Concurrent;
using System.Reflection;

namespace Ecommerce.Api.Common.Events;

public sealed class InMemoryEventBus(IServiceProvider sp, ILogger<InMemoryEventBus> log) : IEventBus
{
    private static readonly ConcurrentDictionary<Type, (Type Handler, MethodInfo Method)> Cache = new();

    public async Task PublishAsync(DomainEvent e, CancellationToken ct = default)
    {
        var (handlerType, method) = Cache.GetOrAdd(e.GetType(), t =>
        {
            var h = typeof(IEventHandler<>).MakeGenericType(t);
            return (h, h.GetMethod(nameof(IEventHandler<DomainEvent>.HandleAsync))!);
        });

        foreach (var handler in sp.GetServices(handlerType))
        {
            try
            {
                await (Task)method.Invoke(handler, [e, ct])!;
            }
            catch (Exception ex)
            {
                log.LogError(ex, "Handler {Handler} lỗi khi xử lý {Event}", handler!.GetType().Name, e.GetType().Name);
            }
        }
    }
}

public static class EventBusExtensions
{
    public static IServiceCollection AddEventBus(this IServiceCollection services)
        => services.AddScoped<IEventBus, InMemoryEventBus>();

    public static IServiceCollection AddEventHandlersFromAssembly(this IServiceCollection services, System.Reflection.Assembly asm)
    {
        foreach (var type in asm.GetTypes().Where(t => t is { IsClass: true, IsAbstract: false }))
            foreach (var i in type.GetInterfaces()
                         .Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IEventHandler<>)))
                services.AddScoped(i, type);
        return services;
    }
}
