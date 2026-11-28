using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Modules.Identity.Contracts;

namespace Ecommerce.Api.Modules.Identity.Entities;

public class User : AggregateRoot
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Name { get; private set; } = "";
    /// <summary>Luôn lưu chữ thường.</summary>
    public string Email { get; private set; } = "";
    public string PasswordHash { get; private set; } = "";
    public string Role { get; private set; } = Roles.Customer;
    public string Language { get; private set; } = "vi";
    public bool IsLocked { get; private set; }
    public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

    /// <summary>Hash SHA-256 của refresh token hiện hành (một phiên/người dùng).</summary>
    public string? RefreshTokenHash { get; private set; }
    public DateTime? RefreshTokenExpiresAt { get; private set; }

    private User() { }

    public static User Create(string name, string email, string passwordHash, string role, string language)
    {
        var u = new User
        {
            Name = name.Trim(),
            Email = email.Trim().ToLowerInvariant(),
            PasswordHash = passwordHash,
            Role = role,
            Language = language,
        };
        u.Raise(new UserRegisteredEvent(u.Id, u.Email, u.Role));
        return u;
    }

    public void SetLocked(bool locked)
    {
        IsLocked = locked;
        if (locked) RevokeRefreshToken();   // khóa là đăng xuất ở mọi nơi
    }

    public void SetLanguage(string language) => Language = language;

    public void SetRefreshToken(string hash, DateTime expiresAt)
    {
        RefreshTokenHash = hash;
        RefreshTokenExpiresAt = expiresAt;
    }

    public void RevokeRefreshToken()
    {
        RefreshTokenHash = null;
        RefreshTokenExpiresAt = null;
    }
}
