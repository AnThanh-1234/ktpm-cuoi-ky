using Ecommerce.Api.Modules.Payment.Contracts;

namespace Ecommerce.Api.Modules.Payment.Providers;

/// <summary>Template Method: every provider follows Validate → Build → Send → Map.</summary>
public abstract class PaymentProviderBase : IPaymentProvider
{
    public abstract string Code { get; }

    public async Task<PaymentResult> CreatePaymentAsync(PaymentRequest request, CancellationToken ct)
    {
        Validate(request);
        var rawRequest = BuildRequest(request);
        var response = await SendAsync(rawRequest, ct);
        return ToResult(response);
    }

    public abstract CallbackResult VerifyCallback(IDictionary<string, string> data);

    protected virtual void Validate(PaymentRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        if (request.OrderId == Guid.Empty)
            throw new ArgumentException("Payment order ID cannot be empty.", nameof(request));
        if (request.Amount <= 0)
            throw new ArgumentOutOfRangeException(nameof(request), "Payment amount must be positive.");
    }

    protected abstract object BuildRequest(PaymentRequest request);
    protected abstract Task<GatewayResponse> SendAsync(object request, CancellationToken ct);
    protected abstract PaymentResult ToResult(GatewayResponse response);

    protected sealed record GatewayResponse(bool Success, string? PayUrl, string? Reference);
}
