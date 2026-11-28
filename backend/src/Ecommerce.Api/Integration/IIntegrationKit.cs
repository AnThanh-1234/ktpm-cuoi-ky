using Ecommerce.Api.Modules.Notification.Contracts;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Shipping.Contracts;

namespace Ecommerce.Api.Integration;

/// <summary>
/// Abstract Factory (E): một chỗ tạo cả bộ payment + shipping + notification.
/// Bản 1 tuần chỉ có MockIntegrationKit (AppMode=Mock).
/// </summary>
public interface IIntegrationKit
{
    IEnumerable<IPaymentProvider> CreatePaymentProviders();
    IShippingProvider CreateShippingProvider();
    INotificationChannel CreateNotificationChannel();
}
