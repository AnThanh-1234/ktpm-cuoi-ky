namespace Ecommerce.Api.Modules.Shipping;

public static class ShippingModule
{
    public static IServiceCollection AddShippingModule(this IServiceCollection services, IConfiguration config)
    {
        // TODO(E): IShippingFeeStrategy, MockCarrierProvider, handler OrderConfirmed -> tạo vận đơn
        return services;
    }
}
