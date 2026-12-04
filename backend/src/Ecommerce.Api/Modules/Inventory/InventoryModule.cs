using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Inventory.Services;

namespace Ecommerce.Api.Modules.Inventory;

public static class InventoryModule
{
    /// <summary>Đăng ký StockService cùng 2 interface IInventoryService (ghi/trừ kho) và IStockReader (chỉ đọc) vào DI.</summary>
    public static IServiceCollection AddInventoryModule(this IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<StockService>();
        services.AddScoped<IInventoryService>(sp => sp.GetRequiredService<StockService>());
        services.AddScoped<IStockReader>(sp => sp.GetRequiredService<StockService>());
        return services;
    }
}
