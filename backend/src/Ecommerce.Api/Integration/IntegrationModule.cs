using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Integration;

/// <summary>Chọn bộ tích hợp theo AppMode và đăng ký các thành phần để module khác inject trực tiếp.</summary>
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
        // Payment: D đăng ký provider của mình; kit chỉ cung cấp bản mock qua CreatePaymentProviders().
        return services;
    }
}
