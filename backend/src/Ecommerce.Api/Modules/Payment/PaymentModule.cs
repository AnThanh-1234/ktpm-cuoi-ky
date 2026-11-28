namespace Ecommerce.Api.Modules.Payment;

public static class PaymentModule
{
    public static IServiceCollection AddPaymentModule(this IServiceCollection services, IConfiguration config)
    {
        // TODO(D): providers (COD, Momo) + IPaymentService
        return services;
    }
}
