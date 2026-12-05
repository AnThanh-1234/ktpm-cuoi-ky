using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Integration;

public static class IntegrationModule
{
    public static IServiceCollection AddIntegrationKit(this IServiceCollection services, IConfiguration config)
    {
        var mode = config["AppMode"] ?? "Mock";
        if (!string.Equals(mode, "Mock", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException(
                $"AppMode '{mode}' chưa được hỗ trợ; hiện chỉ có Mock (MockIntegrationKit).");

        var feeStrategy = (config["Shipping:FeeStrategy"] ?? "Fixed").Trim();
        if (!feeStrategy.Equals("Fixed", StringComparison.OrdinalIgnoreCase)
            && !feeStrategy.Equals("Express", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                $"Shipping fee strategy '{feeStrategy}' is not supported. Use 'Fixed' or 'Express'.");
        }

        services.AddScoped<IIntegrationKit, MockIntegrationKit>();
        services.AddScoped(sp => sp.GetRequiredService<IIntegrationKit>().CreateShippingProvider());
        services.AddScoped(sp => sp.GetRequiredService<IIntegrationKit>().CreateNotificationChannel());
        return services;
    }
}
