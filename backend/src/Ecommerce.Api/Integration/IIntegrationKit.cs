using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Integration;

public interface IIntegrationKit
{
    IEnumerable<IPaymentProvider> CreatePaymentProviders();
    IShippingProvider CreateShippingProvider();
    INotificationChannel CreateNotificationChannel();
}
