using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Promotion;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Decorators;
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
        await using var provider = BuildProvider();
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
    public async Task Rejects_invalid_voucher_by_field(string code, int subtotal)
    {
        await using var provider = BuildProvider();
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

    private static ServiceProvider BuildProvider()
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Promotion:Vouchers:FIXED:Kind"] = "Fixed",
            ["Promotion:Vouchers:FIXED:Value"] = "150",
            ["Promotion:Vouchers:PERCENT:Kind"] = "Percentage",
            ["Promotion:Vouchers:PERCENT:Value"] = "25",
            ["Promotion:Vouchers:PERCENT:MinimumSubtotal"] = "50",
            ["Promotion:Vouchers:PERCENT:FreeShipping"] = "true",
            ["Promotion:Vouchers:SHIP:FreeShipping"] = "true",
            ["Promotion:Vouchers:EXPIRED:FreeShipping"] = "true",
            ["Promotion:Vouchers:EXPIRED:ExpiresAt"] = "2000-01-01T00:00:00Z",
            ["Promotion:Vouchers:NEGATIVE:Kind"] = "Fixed",
            ["Promotion:Vouchers:NEGATIVE:Value"] = "-1"
        }).Build();
        return new ServiceCollection().AddPromotionModule(config).BuildServiceProvider();
    }
}
