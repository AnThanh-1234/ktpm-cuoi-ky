namespace Ecommerce.Api.Modules.Ordering.Contracts;

public interface IPurchaseVerifier
{
    Task<bool> HasPurchasedAsync(Guid customerId, Guid productId, bool deliveredOnly, CancellationToken ct = default);
}
