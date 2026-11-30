using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Cart.Services;

namespace Ecommerce.Api.Modules.Cart;

public static class CartModule
{
    public static IServiceCollection AddCartModule(this IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<CartService>();
        services.AddScoped<ICartService>(sp => sp.GetRequiredService<CartService>());
        services.AddScoped<ICartItemService>(sp => sp.GetRequiredService<CartService>());
        return services;
    }
}
