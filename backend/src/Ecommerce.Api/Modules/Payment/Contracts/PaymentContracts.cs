using Ecommerce.Api.Common.Events;

namespace Ecommerce.Api.Modules.Payment.Contracts;

// Chủ module: D.

public sealed record PaymentRequest(Guid OrderId, decimal Amount, string Method);

public sealed record PaymentResult(bool Success, string? PayUrl, string? Reference);

public sealed record CallbackResult(bool IsValid, Guid OrderId, bool Paid, string? Reference);

public static class PaymentMethods
{
    public const string CashOnDelivery = "cod";
    public const string Momo = "momo";
}

/// <summary>Strategy + Adapter: COD, Momo.</summary>
public interface IPaymentProvider
{
    string Code { get; }
    Task<PaymentResult> CreatePaymentAsync(PaymentRequest r, CancellationToken ct);
    CallbackResult VerifyCallback(IDictionary<string, string> data);
}

public interface IPaymentService
{
    Task<PaymentResult> CreatePaymentAsync(PaymentRequest r, CancellationToken ct = default);

    /// <summary>Callback luôn idempotent: gọi lại cùng giao dịch không đổi kết quả.</summary>
    Task HandleCallbackAsync(string method, IDictionary<string, string> data, CancellationToken ct = default);
}

public sealed record PaymentSucceededEvent(Guid OrderId, string Method) : DomainEvent;
