namespace Ecommerce.Api.Modules.Cart;

public static class CartModule
{
    public static IServiceCollection AddCartModule(this IServiceCollection services, IConfiguration config)
    {
        // TODO(C): services.AddScoped<ICartService, CartService>();
        return services;
    }
}
