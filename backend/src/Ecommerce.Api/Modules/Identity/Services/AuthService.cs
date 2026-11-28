using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Identity.Services;

public sealed record UserInfo(string Id, string Email, string Name, string Role, string Language)
{
    public static UserInfo From(User u) => new(u.Id.ToString(), u.Email, u.Name, u.Role, u.Language);
}

/// <summary>Khớp <c>IToken</c> ở FE. Token cũng được set vào cookie httpOnly.</summary>
public sealed record AuthResult(
    string AccessToken, string RefreshToken, int ExpiresInRefreshToken, UserInfo User);

public sealed class AuthService(AppDbContext db, TokenService tokens)
{
    private DbSet<User> Users => db.Set<User>();

    public async Task<AuthResult> RegisterAsync(
        string name, string email, string password, string? role, string language, CancellationToken ct)
    {
        role ??= Roles.Customer;
        if (!Roles.SelfRegistrable.Contains(role))
            throw ApiException.FieldError("role", MessageCodes.EnterCorrect, "role");

        var normalized = email.Trim().ToLowerInvariant();
        if (await Users.AnyAsync(u => u.Email == normalized, ct))
            throw ApiException.FieldError("email", MessageCodes.AlreadyExists, "email");

        var user = User.Create(name, normalized, BCrypt.Net.BCrypt.HashPassword(password), role, language);
        Users.Add(user);
        var result = IssueTokens(user);
        await db.SaveChangesAsync(ct);   // lưu user + refresh hash cùng lúc, rồi mới phát UserRegisteredEvent
        return result;
    }

    public async Task<AuthResult> LoginAsync(string email, string password, CancellationToken ct)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var user = await Users.FirstOrDefaultAsync(u => u.Email == normalized, ct);

        // Cùng một lỗi cho "không có email" và "sai mật khẩu" để không lộ tài khoản nào tồn tại.
        if (user is null || !BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
            throw ApiException.FieldError("emailPassword", MessageCodes.BadCredentials);

        if (user.IsLocked) throw ApiException.AccountLocked();

        var result = IssueTokens(user);
        await db.SaveChangesAsync(ct);
        return result;
    }

    /// <summary>Đổi refresh token (xoay vòng). Token cũ dùng lại sẽ bị từ chối.</summary>
    public async Task<AuthResult> RefreshAsync(string? rawRefreshToken, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(rawRefreshToken)) throw ApiException.Unauthenticated();

        var hash = TokenService.Hash(rawRefreshToken);
        var user = await Users.FirstOrDefaultAsync(u => u.RefreshTokenHash == hash, ct);

        if (user is null || user.RefreshTokenExpiresAt is not { } exp || exp <= DateTime.UtcNow)
            throw ApiException.Unauthenticated();
        if (user.IsLocked) throw ApiException.AccountLocked();

        var result = IssueTokens(user);
        await db.SaveChangesAsync(ct);
        return result;
    }

    public async Task LogoutAsync(string? rawRefreshToken, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(rawRefreshToken)) return;
        var hash = TokenService.Hash(rawRefreshToken);
        var user = await Users.FirstOrDefaultAsync(u => u.RefreshTokenHash == hash, ct);
        if (user is null) return;
        user.RevokeRefreshToken();
        await db.SaveChangesAsync(ct);
    }

    public async Task<UserInfo> GetProfileAsync(Guid id, CancellationToken ct)
    {
        var user = await Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct)
                   ?? throw ApiException.NotFound("user");
        return UserInfo.From(user);
    }

    /// <summary>Đổi ngôn ngữ ưa thích (FE dùng để chuyển locale khi đăng nhập).</summary>
    public async Task<UserInfo> SetLanguageAsync(Guid id, string? language, CancellationToken ct)
    {
        if (language is not (LanguageService.Vi or LanguageService.En))
            throw ApiException.FieldError("language", MessageCodes.EnterCorrect, "language");

        var user = await Users.FirstOrDefaultAsync(u => u.Id == id, ct)
                   ?? throw ApiException.NotFound("user");
        user.SetLanguage(language);
        await db.SaveChangesAsync(ct);
        return UserInfo.From(user);
    }

    private AuthResult IssueTokens(User user)
    {
        var (raw, hash) = tokens.CreateRefreshToken();
        user.SetRefreshToken(hash, DateTime.UtcNow.Add(tokens.RefreshLifetime));
        return new AuthResult(
            tokens.CreateAccessToken(user), raw, (int)tokens.RefreshLifetime.TotalSeconds, UserInfo.From(user));
    }
}
