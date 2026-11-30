using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Payment.Providers;
using Ecommerce.Api.Modules.Payment.Services;

namespace Ecommerce.Api.Modules.Payment;

public static class PaymentModule
{
    public static IServiceCollection AddPaymentModule(this IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<IPaymentProvider, CodProvider>();
        services.AddScoped<IPaymentProvider, MomoProvider>();
        services.AddScoped<IPaymentService, PaymentService>();
        return services;
    }
}
