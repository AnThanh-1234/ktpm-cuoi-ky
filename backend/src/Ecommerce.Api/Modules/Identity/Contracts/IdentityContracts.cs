using Ecommerce.Api.Common.Events;

namespace Ecommerce.Api.Modules.Identity.Contracts;

/// <summary>Vai trò (khớp claim <c>role</c> trong JWT và enum <c>Role</c> ở FE).</summary>
public static class Roles
{
    public const string Customer = "Customer";
    public const string Seller = "Seller";
    public const string Admin = "Admin";

    public static readonly string[] All = [Customer, Seller, Admin];

    /// <summary>Vai trò được tự chọn khi đăng ký (Admin chỉ được cấp bởi hệ thống).</summary>
    public static readonly string[] SelfRegistrable = [Customer, Seller];
}

/// <summary>Người dùng hiện tại của request; module khác dùng để lọc theo CustomerId/SellerId.</summary>
public interface ICurrentUser
{
    bool IsAuthenticated { get; }
    Guid Id { get; }
    string Role { get; }
}

public sealed record UserRegisteredEvent(Guid UserId, string Email, string Role) : DomainEvent;

/// <summary>Thông tin công khai của Shop (người bán) hiển thị trên trang chi tiết sản phẩm.</summary>
public sealed record SellerShopDto(Guid SellerId, string Name, DateTime JoinedAt);

public interface ISellerProfileReader
{
    Task<SellerShopDto?> GetShopAsync(Guid sellerId, CancellationToken ct = default);
}

/// <summary>Tra tên hiển thị của nhiều người dùng (vd hiện tên người đánh giá), không lộ các trường khác.</summary>
public interface IUserNameReader
{
    Task<IReadOnlyDictionary<Guid, string>> GetNamesAsync(IEnumerable<Guid> userIds, CancellationToken ct = default);
}
