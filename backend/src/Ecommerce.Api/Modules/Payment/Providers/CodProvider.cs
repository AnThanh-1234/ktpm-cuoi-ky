using Ecommerce.Api.Modules.Payment.Contracts;

namespace Ecommerce.Api.Modules.Payment.Providers;

/// <summary>Strategy for cash on delivery: payment is collected by the carrier, not online.</summary>
public sealed class CodProvider : PaymentProviderBase
{
    public override string Code => PaymentMethods.CashOnDelivery;

    protected override object BuildRequest(PaymentRequest request) => request;

    protected override Task<GatewayResponse> SendAsync(object request, CancellationToken ct)
    {
        ct.ThrowIfCancellationRequested();
        var payment = (PaymentRequest)request;
        return Task.FromResult(new GatewayResponse(true, null, $"COD-{payment.OrderId:N}"));
    }

    protected override PaymentResult ToResult(GatewayResponse response)
        => new(response.Success, response.PayUrl, response.Reference);

    public override CallbackResult VerifyCallback(IDictionary<string, string> data)
        => new(false, Guid.Empty, false, null);
}
