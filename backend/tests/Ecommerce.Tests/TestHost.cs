using Ecommerce.Api.Common.Persistence;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;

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
                .AddInterceptors(sp.GetRequiredService<DomainEventInterceptor>()));

            configure?.Invoke(s);
        }));
}
