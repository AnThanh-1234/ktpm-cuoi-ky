namespace Ecommerce.Api.Modules.Promotion;

public static class PromotionModule
{
    public static IServiceCollection AddPromotionModule(this IServiceCollection services, IConfiguration config)
    {
        // TODO(C): services.AddScoped<IPromotionService, PromotionService>();
        return services;
    }
}
