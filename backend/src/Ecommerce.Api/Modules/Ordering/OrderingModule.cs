using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Ordering.Services;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;
using Ecommerce.Api.Common.Persistence;

namespace Ecommerce.Api.Modules.Ordering;

public static class OrderingModule
{
    public static IServiceCollection AddOrderingModule(this IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<OrderService>();
        services.AddScoped<IOrderService>(sp => sp.GetRequiredService<OrderService>());
        services.AddScoped<IPurchaseVerifier, PurchaseVerifier>();
        services.AddScoped<IOrderPaymentService>(sp => sp.GetRequiredService<OrderService>());
        services.AddScoped<ICheckoutService>(sp => new CheckoutFacade(
            sp.GetRequiredService<ICartService>(),
            sp.GetRequiredService<ICatalogService>(),
            sp.GetRequiredService<IInventoryService>(),
            sp.GetRequiredService<IShippingService>(),
            sp.GetRequiredService<IPromotionService>(),
            sp.GetRequiredService<ICustomerVoucherCheckout>(),
            sp.GetRequiredService<IPaymentService>(),
            sp.GetRequiredService<AppDbContext>(),
            sp.GetRequiredService<ILogger<CheckoutFacade>>()));
        return services;
    }
}
