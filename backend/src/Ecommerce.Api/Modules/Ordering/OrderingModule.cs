using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Ecommerce.Api.Modules.Ordering.Services;

namespace Ecommerce.Api.Modules.Ordering;

public static class OrderingModule
{
    public static IServiceCollection AddOrderingModule(this IServiceCollection services, IConfiguration config)
    {
        services.AddScoped(sp => new OrderService(
            sp.GetRequiredService<AppDbContext>(),
            sp.GetRequiredService<IInventoryService>()));
        services.AddScoped<IOrderService>(sp => sp.GetRequiredService<OrderService>());
        services.AddScoped<IOrderPaymentService>(sp => sp.GetRequiredService<OrderService>());
        services.AddScoped<ICheckoutService>(sp => new CheckoutFacade(
            sp.GetRequiredService<ICartService>(),
            sp.GetRequiredService<ICatalogService>(),
            sp.GetRequiredService<IInventoryService>(),
            sp.GetRequiredService<IShippingService>(),
            sp.GetRequiredService<IPromotionService>(),
            sp.GetRequiredService<IPaymentService>(),
            sp.GetRequiredService<AppDbContext>(),
            sp.GetRequiredService<ILogger<CheckoutFacade>>()));
        return services;
    }
}
