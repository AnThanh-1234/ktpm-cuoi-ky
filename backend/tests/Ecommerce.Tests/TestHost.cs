using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Ecommerce.Tests;

/// <summary>Khởi động API thật nhưng thay PostgreSQL bằng DB trong bộ nhớ (không cần server).</summary>
public static class TestHost
{
    public static WebApplicationFactory<Program> Create(Action<IServiceCollection>? configure = null)
        => new WebApplicationFactory<Program>().WithWebHostBuilder(b => b.ConfigureServices(s =>
        {
            foreach (var d in s.Where(d =>
                         d.ServiceType == typeof(DbContextOptions<AppDbContext>) ||
                         d.ServiceType == typeof(IDbContextOptionsConfiguration<AppDbContext>)).ToList())
                s.Remove(d);

            var name = Guid.NewGuid().ToString();
            s.AddDbContext<AppDbContext>((sp, o) => o
                .UseInMemoryDatabase(name)
                .AddInterceptors(
                    sp.GetRequiredService<DomainEventInterceptor>(),
                    sp.GetRequiredService<DomainEventTransactionInterceptor>()));
            s.RemoveAll<IInventoryService>();   // module Inventory thật cần DB quan hệ; test dùng bản giả (xem StockServiceTests)
            s.AddSingleton<IInventoryService, TestInventoryService>();

            configure?.Invoke(s);
        }));
}

internal sealed class TestInventoryService : IInventoryService
{
    public Task<bool> TryReserveAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
        => Task.FromResult(true);

    public Task ReleaseAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
        => Task.CompletedTask;
}
