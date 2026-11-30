using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Ordering.Contracts;
using Ecommerce.Api.Modules.Payment.Contracts;

namespace Ecommerce.Api.Modules.Payment.Services;

public sealed class PaymentService(
    IEnumerable<IPaymentProvider> providers,
    IOrderPaymentService orders) : IPaymentService
{
    private readonly IReadOnlyDictionary<string, IPaymentProvider> _providers =
        providers.ToDictionary(p => p.Code, StringComparer.OrdinalIgnoreCase);

    public Task<PaymentResult> CreatePaymentAsync(PaymentRequest request, CancellationToken ct = default)
        => GetProvider(request.Method).CreatePaymentAsync(request, ct);

    public async Task HandleCallbackAsync(
        string method,
        IDictionary<string, string> data,
        CancellationToken ct = default)
    {
        var provider = GetProvider(method);
        var callback = provider.VerifyCallback(data);
        if (!callback.IsValid)
            throw ApiException.BadRequest(MessageCodes.InvalidPaymentCallback);

        if (callback.Paid)
            await orders.MarkPaidAsync(callback.OrderId, provider.Code, callback.Reference, ct);
    }

    private IPaymentProvider GetProvider(string method)
    {
        if (!string.IsNullOrWhiteSpace(method) && _providers.TryGetValue(method.Trim(), out var provider))
            return provider;

        throw ApiException.FieldError("paymentMethod", MessageCodes.EnterCorrect, "paymentMethod");
    }
}
