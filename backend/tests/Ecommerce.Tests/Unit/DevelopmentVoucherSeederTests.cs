using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace Ecommerce.Tests.Unit;

public sealed class DevelopmentVoucherSeederTests
{
    [Theory]
    [InlineData("Development", true, 2)]
    [InlineData("Development", false, 0)]
    [InlineData("Production", true, 0)]
    public async Task Seeds_db_only_when_opted_in_on_development(string environment, bool enabled, int expected)
    {
        var builder = WebApplication.CreateBuilder(new WebApplicationOptions { EnvironmentName = environment });
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Seed:PromotionVouchers"] = enabled.ToString()
        }).Build();
        var database = Guid.NewGuid().ToString();
        var services = new ServiceCollection();
        services.AddSingleton(builder.Environment);
        services.AddSingleton<IConfiguration>(configuration);
        services.AddDbContext<AppDbContext>(o => o.UseInMemoryDatabase(database));
        services.AddPromotionModule(configuration);
        await using var provider = services.BuildServiceProvider();
        var seeder = provider.GetServices<IHostedService>().Single();
        await seeder.StartAsync(CancellationToken.None);
        await seeder.StartAsync(CancellationToken.None);
        await using var scope = provider.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var vouchers = await db.Set<Voucher>().OrderBy(v => v.Code).ToArrayAsync();
        Assert.Equal(expected, vouchers.Length);
        if (expected == 0) return;

        Assert.Equal("DEMO10", vouchers[0].Code);
        Assert.Equal("DEMOSHIP", vouchers[1].Code);
        var promotions = scope.ServiceProvider.GetRequiredService<IPromotionService>();
        Assert.Equal(10_000m, (await promotions.ApplyAsync("DEMO10", 100_000m, 30_000m)).ItemsDiscount);
        Assert.Equal(30_000m, (await promotions.ApplyAsync("DEMOSHIP", 100_000m, 30_000m)).ShippingDiscount);
    }
}
