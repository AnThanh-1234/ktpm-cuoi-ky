using Ecommerce.Api.Modules.Payment.Contracts;

namespace Ecommerce.Api.Modules.Payment.Providers;

/// <summary>
/// Mock Momo adapter for the one-week demo. Replace SendAsync and callback verification with the
/// signed Momo sandbox protocol before accepting real payments.
/// </summary>
public sealed class MomoProvider : PaymentProviderBase
{
    public override string Code => PaymentMethods.Momo;

    protected override object BuildRequest(PaymentRequest request) => request;

    protected override Task<GatewayResponse> SendAsync(object request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var payment = (PaymentRequest)request;
        return Task.FromResult(new GatewayResponse(
            true,
            $"mock://momo/pay/{payment.OrderId:N}",
            $"MOMO-{payment.OrderId:N}"));
    }

    protected override PaymentResult ToResult(GatewayResponse response)
        => new(response.Success, response.PayUrl, response.Reference);

    public override CallbackResult VerifyCallback(IDictionary<string, string> data)
    {
        if (!data.TryGetValue("orderId", out var rawId)
            || !Guid.TryParse(rawId, out var orderId)
            || !data.TryGetValue("paid", out var rawPaid)
            || !bool.TryParse(rawPaid, out var paid))
            return new CallbackResult(false, Guid.Empty, false, null);

        data.TryGetValue("reference", out var reference);
        if (paid && string.IsNullOrWhiteSpace(reference))
            return new CallbackResult(false, Guid.Empty, false, null);

        return new CallbackResult(true, orderId, paid, reference);
    }
}
