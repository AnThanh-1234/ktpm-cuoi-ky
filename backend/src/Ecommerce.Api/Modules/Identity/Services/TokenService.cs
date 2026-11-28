using System.Security.Cryptography;
using System.Text;
using Ecommerce.Api.Modules.Identity.Entities;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Ecommerce.Api.Modules.Identity.Services;

public sealed class JwtOptions
{
    public string Issuer { get; set; } = "ecommerce-api";
    public string Audience { get; set; } = "ecommerce-web";
    /// <summary>Khóa ký HS256, tối thiểu 32 ký tự. Production đặt qua biến môi trường/secret.</summary>
    public string Key { get; set; } = "";
    public int AccessMinutes { get; set; } = 15;
    public int RefreshDays { get; set; } = 7;
}

public sealed class TokenService(IOptions<JwtOptions> options)
{
    private readonly JwtOptions _o = options.Value;

    public TimeSpan RefreshLifetime => TimeSpan.FromDays(_o.RefreshDays);
    public TimeSpan AccessLifetime => TimeSpan.FromMinutes(_o.AccessMinutes);

    public static SymmetricSecurityKey SigningKey(JwtOptions o) => new(Encoding.UTF8.GetBytes(o.Key));

    /// <summary>JWT truy cập: claim sub, email, name, role (không chứa dữ liệu nhạy cảm).</summary>
    public string CreateAccessToken(User user)
    {
        var descriptor = new SecurityTokenDescriptor
        {
            Issuer = _o.Issuer,
            Audience = _o.Audience,
            Expires = DateTime.UtcNow.Add(AccessLifetime),
            SigningCredentials = new SigningCredentials(SigningKey(_o), SecurityAlgorithms.HmacSha256),
            Claims = new Dictionary<string, object>
            {
                ["sub"] = user.Id.ToString(),
                ["email"] = user.Email,
                ["name"] = user.Name,
                ["role"] = user.Role,
            },
        };
        return new JsonWebTokenHandler().CreateToken(descriptor);
    }

    /// <summary>Refresh token ngẫu nhiên (không phải JWT); DB chỉ lưu hash.</summary>
    public (string Raw, string Hash) CreateRefreshToken()
    {
        var raw = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48))
            .Replace('+', '-').Replace('/', '_').TrimEnd('=');
        return (raw, Hash(raw));
    }

    public static string Hash(string raw)
        => Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(raw)));
}
