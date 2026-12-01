using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Promotion.Services;

internal sealed class DevelopmentVoucherSeeder(
    IWebHostEnvironment environment, IConfiguration config, IServiceScopeFactory scopes, TimeProvider clock) : IHostedService
{
    public async Task StartAsync(CancellationToken ct)
    {
        if (!environment.IsDevelopment() || !config.GetValue("Seed:PromotionVouchers", false)) return;

        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var expiresAt = clock.GetUtcNow().AddDays(30);
        await AddIfMissingAsync(db, "DEMO10", new VoucherRequest
        {
            Kind = VoucherDiscountKind.Percentage, Value = 10m, MinimumSubtotal = 100_000m, ExpiresAt = expiresAt
        }, ct);
        await AddIfMissingAsync(db, "DEMOSHIP", new VoucherRequest
        {
            FreeShipping = true, MinimumSubtotal = 100_000m, ExpiresAt = expiresAt
        }, ct);
        await db.SaveChangesAsync(ct);
    }

    private static async Task AddIfMissingAsync(AppDbContext db, string code, VoucherRequest request, CancellationToken ct)
    {
        if (await db.Set<Voucher>().AnyAsync(v => v.Code == code, ct)) return;
        var voucher = new Voucher(code);
        voucher.Update(request);
        db.Add(voucher);
    }

    public Task StopAsync(CancellationToken ct) => Task.CompletedTask;
}
