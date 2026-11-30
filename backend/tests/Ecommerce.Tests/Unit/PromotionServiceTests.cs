using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Promotion;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Decorators;
using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Ecommerce.Tests.Unit;

public sealed class PromotionServiceTests
{
    [Theory]
    [InlineData(null, 0, 0, 120)]
    [InlineData("fixed", 100, 0, 20)]
    [InlineData(" PERCENT ", 25, 20, 75)]
    [InlineData("ship", 0, 20, 100)]
    public async Task Quotes_original_discount_and_final_price(string? code, int items, int shipping, int final)
    {
        await using var provider = await BuildProvider();
        await using var scope = provider.CreateAsyncScope();
        var result = await scope.ServiceProvider.GetRequiredService<IPromotionService>().ApplyAsync(code, 100m, 20m);
        Assert.Equal(120m, result.OriginalPrice);
        Assert.Equal((decimal)items, result.ItemsDiscount);
        Assert.Equal((decimal)shipping, result.ShippingDiscount);
        Assert.Equal((decimal)(items + shipping), result.TotalDiscount);
        Assert.Equal((decimal)final, result.FinalPrice);
    }

    [Theory]
    [InlineData("unknown", 100)]
    [InlineData("expired", 100)]
    [InlineData("percent", 49)]
    [InlineData("negative", 100)]
    [InlineData("disabled", 100)]
    public async Task Rejects_invalid_voucher_by_field(string code, int subtotal)
    {
        await using var provider = await BuildProvider();
        await using var scope = provider.CreateAsyncScope();
        var service = scope.ServiceProvider.GetRequiredService<IPromotionService>();
        var error = await Assert.ThrowsAsync<ApiException>(async () => await service.ApplyAsync(code, subtotal, 20m));
        Assert.Equal(422, error.StatusCode);
        var fields = Assert.IsAssignableFrom<IDictionary<string, object?>>(error.Messages);
        Assert.Equal(MessageCodes.InvalidVoucher, Assert.IsType<ApiError>(fields["voucherCode"]).Code);
    }

    [Fact]
    public void Decorators_chain_without_negative_price_or_negative_discount()
    {
        var basePrice = new BasePrice(50m);
        Assert.Equal(50m, new VoucherDecorator(basePrice, -1m).GetPrice());
        Assert.Equal(0m, new FreeShipDecorator(new VoucherDecorator(basePrice, 30m), 25m).GetPrice());
    }

    [Theory]
    [InlineData(-1, 5, 0, 0)]
    [InlineData(10, -1, 0, 0)]
    [InlineData(10, 5, -1, 0)]
    [InlineData(10, 5, 0, -1)]
    [InlineData(10, 5, 11, 0)]
    [InlineData(10, 5, 0, 6)]
    public void Result_rejects_invalid_amounts(int subtotal, int fee, int itemsDiscount, int shippingDiscount)
    {
        Assert.ThrowsAny<ArgumentOutOfRangeException>(() => new PromotionResult(subtotal, fee, itemsDiscount, shippingDiscount, null));
    }

    [Fact]
    public void Result_accepts_free_orders_and_sets_original_price()
    {
        var result = new PromotionResult(10m, 5m, 10m, 5m, "FREE");
        Assert.Equal(15m, result.OriginalPrice);
        Assert.Equal(0m, result.FinalPrice);
        Assert.Equal(0m, new PromotionResult(0m, 0m, 0m, 0m, null).FinalPrice);
    }

    private static async Task<ServiceProvider> BuildProvider()
    {
        var services = new ServiceCollection();
        var database = Guid.NewGuid().ToString();
        services.AddDbContext<AppDbContext>(o => o.UseInMemoryDatabase(database));
        services.AddPromotionModule(new ConfigurationBuilder().Build());
        var provider = services.BuildServiceProvider();
        await using var scope = provider.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var vouchers = new Dictionary<string, VoucherRequest>
        {
            ["FIXED"] = new() { Kind = VoucherDiscountKind.Fixed, Value = 150m },
            ["PERCENT"] = new() { Kind = VoucherDiscountKind.Percentage, Value = 25m, MinimumSubtotal = 50m, FreeShipping = true },
            ["SHIP"] = new() { FreeShipping = true },
            ["EXPIRED"] = new() { FreeShipping = true, ExpiresAt = DateTimeOffset.UnixEpoch },
            ["NEGATIVE"] = new() { Kind = VoucherDiscountKind.Fixed, Value = -1m },
            ["DISABLED"] = new() { FreeShipping = true, IsActive = false }
        };
        foreach (var (code, rule) in vouchers)
        {
            var voucher = new Voucher(code);
            voucher.Update(rule);
            db.Add(voucher);
        }
        await db.SaveChangesAsync();
        return provider;
    }
}
