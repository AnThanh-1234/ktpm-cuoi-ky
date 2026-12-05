using Ecommerce.Api.Common.Events;

namespace Ecommerce.Api.Modules.Identity.Contracts;

public static class Roles
{
    public const string Customer = "Customer";
    public const string Seller = "Seller";
    public const string Admin = "Admin";

    public static readonly string[] All = [Customer, Seller, Admin];

    public static readonly string[] SelfRegistrable = [Customer, Seller];
}

public interface ICurrentUser
{
    bool IsAuthenticated { get; }
    Guid Id { get; }
    string Role { get; }
}

public sealed record UserRegisteredEvent(Guid UserId, string Email, string Role) : DomainEvent;

public sealed record SellerShopDto(Guid SellerId, string Name, DateTime JoinedAt);

public interface ISellerProfileReader
{
    Task<SellerShopDto?> GetShopAsync(Guid sellerId, CancellationToken ct = default);
}

public interface IUserNameReader
{
    Task<IReadOnlyDictionary<Guid, string>> GetNamesAsync(IEnumerable<Guid> userIds, CancellationToken ct = default);
}
