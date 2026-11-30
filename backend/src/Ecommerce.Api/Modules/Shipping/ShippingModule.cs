using Ecommerce.Api.Modules.Shipping.Contracts;
using Ecommerce.Api.Modules.Shipping.Services;

namespace Ecommerce.Api.Modules.Shipping;

public static class ShippingModule
{
    public static IServiceCollection AddShippingModule(this IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<IShippingService, ShippingService>();
        return services;
    }
}
