namespace Ecommerce.Api.Modules.Payment.Services;

public static class MockPaymentCallbackPolicy
{
    public static bool IsEnabled(string? appMode, bool isDevelopment)
        => isDevelopment
           && string.Equals(appMode, "Mock", StringComparison.OrdinalIgnoreCase);
}
