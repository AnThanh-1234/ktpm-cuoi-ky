using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Services;
using Ecommerce.Api.Modules.Promotion.Strategies;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Ecommerce.Api.Modules.Promotion;

public static class PromotionModule
{
    public static IServiceCollection AddPromotionModule(this IServiceCollection services, IConfiguration config)
    {
        services.Configure<PromotionOptions>(config.GetSection("Promotion"));
        services.TryAddSingleton(TimeProvider.System);
        services.AddSingleton<IVoucherDiscountStrategy, FixedVoucherDiscount>();
        services.AddSingleton<IVoucherDiscountStrategy, PercentageVoucherDiscount>();
        services.AddScoped<IPromotionService, PromotionService>();
        return services;
    }
}
