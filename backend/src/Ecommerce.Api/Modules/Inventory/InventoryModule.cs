namespace Ecommerce.Api.Modules.Inventory;

public static class InventoryModule
{
    public static IServiceCollection AddInventoryModule(this IServiceCollection services, IConfiguration config)
    {
        // TODO(B): services.AddScoped<IInventoryService, StockService>();
        return services;
    }
}
