using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Entities;
using Ecommerce.Api.Modules.Identity.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Ecommerce.Api.Modules.Identity;

public static class IdentityModule
{
    private const string AuthFailure = "auth_failure";
    private const string Locked = "locked";
    private static readonly TimeSpan LockedCacheTtl = TimeSpan.FromSeconds(30);

    public static string LockedCacheKey(Guid id) => $"user-locked:{id}";

    public static IServiceCollection AddIdentityModule(this IServiceCollection services, IConfiguration config)
    {
        var jwt = config.GetSection("Jwt").Get<JwtOptions>() ?? new JwtOptions();
        if (jwt.Key.Length < 32)
            throw new InvalidOperationException(
                "Jwt:Key phải có ít nhất 32 ký tự (đặt bằng user-secrets hoặc biến môi trường Jwt__Key).");

        services.Configure<JwtOptions>(config.GetSection("Jwt"));
        PasswordHasher.Configure(config.GetValue("Auth:BcryptWorkFactor", PasswordHasher.DefaultWorkFactor));
        services.AddMemoryCache();
        services.AddSingleton<TokenService>();
        services.AddScoped<AuthService>();
        services.AddScoped<UserAdminService>();
        services.AddScoped<ICurrentUser, CurrentUser>();
        services.AddScoped<ISellerProfileReader, SellerProfileReader>();
        services.AddScoped<IUserNameReader, UserNameReader>();

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(o =>
            {
                o.MapInboundClaims = false;   // giữ nguyên tên claim: sub, email, name, role
                o.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidIssuer = jwt.Issuer,
                    ValidAudience = jwt.Audience,
                    IssuerSigningKey = TokenService.SigningKey(jwt),
                    ClockSkew = TimeSpan.FromSeconds(5),
                    NameClaimType = "name",
                    RoleClaimType = "role",
                };
                o.Events = new JwtBearerEvents
                {
                    // Token nằm trong cookie httpOnly (header Authorization: Bearer vẫn dùng được, vd Postman).
                    OnMessageReceived = ctx =>
                    {
                        ctx.Token ??= ctx.Request.Cookies[AuthCookies.Access];
                        return Task.CompletedTask;
                    },
                    // Token còn hạn nhưng tài khoản đã bị khóa/xóa thì không cho đi tiếp.
                    OnTokenValidated = async ctx =>
                    {
                        var sub = ctx.Principal?.FindFirst("sub")?.Value;
                        if (!Guid.TryParse(sub, out var id)) { ctx.Fail("invalid sub"); return; }

                        // Cache 30s để không truy vấn DB ở MỌI request; SetLockedAsync xóa cache nên khóa có hiệu lực ngay.
                        var sp = ctx.HttpContext.RequestServices;
                        var cache = sp.GetRequiredService<IMemoryCache>();
                        if (!cache.TryGetValue(LockedCacheKey(id), out bool? locked))
                        {
                            var db = sp.GetRequiredService<AppDbContext>();
                            locked = await db.Set<User>().AsNoTracking()
                                .Where(u => u.Id == id).Select(u => (bool?)u.IsLocked)
                                .FirstOrDefaultAsync(ctx.HttpContext.RequestAborted);
                            if (locked is not null) cache.Set(LockedCacheKey(id), locked, LockedCacheTtl);
                        }

                        if (locked is null) ctx.Fail("user not found");
                        else if (locked == true)
                        {
                            ctx.HttpContext.Items[AuthFailure] = Locked;
                            ctx.Fail("user locked");
                        }
                    },
                    // 401 theo hợp đồng chung: hết hạn -> token/MSE00037 (FE tự refresh), khóa -> user/MSE00087.
                    OnChallenge = async ctx =>
                    {
                        ctx.HandleResponse();                        var lang = ctx.HttpContext.RequestServices.GetRequiredService<ILanguage>();

                        object message =
                            ctx.HttpContext.Items[AuthFailure] as string == Locked
                                ? new Dictionary<string, object?> { ["user"] = new ApiError(MessageCodes.AccountLocked) }
                            : IsExpired(ctx.AuthenticateFailure)
                                ? new Dictionary<string, object?> { ["token"] = new ApiError(MessageCodes.Expired, null, ["token"]) }
                                : new Dictionary<string, object?> { ["token"] = new ApiError(MessageCodes.Unauthenticated) };

                        await ApiExceptionHandler.Write(ctx.HttpContext, new Responsive
                        {
                            StatusCode = StatusCodes.Status401Unauthorized,
                            Message = ApiExceptionHandler.Render(message, lang),
                        });
                    },
                };
            });

        services.AddAuthorization();
        return services;
    }

    /// <summary>Lỗi xác thực là do token hết hạn (kể cả khi bị bọc trong AggregateException/InnerException).</summary>
    private static bool IsExpired(Exception? ex) => ex switch
    {
        null => false,
        SecurityTokenExpiredException => true,
        AggregateException agg => agg.InnerExceptions.Any(IsExpired),
        _ => IsExpired(ex.InnerException),
    };

    /// <summary>Áp migration (chỉ với DB quan hệ) và tạo tài khoản Admin đầu tiên từ cấu hình Seed:Admin.</summary>
    public static async Task InitializeIdentityAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        if (db.Database.IsRelational() && app.Configuration.GetValue("Database:AutoMigrate", app.Environment.IsDevelopment()))
            await db.Database.MigrateAsync();

        var seed = app.Configuration.GetSection("Seed:Admin");
        var email = seed["Email"]?.Trim().ToLowerInvariant();
        var password = seed["Password"];
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password)) return;

        if (await db.Set<User>().AnyAsync(u => u.Email == email)) return;

        db.Set<User>().Add(User.Create(
            seed["Name"] ?? "Admin", email, PasswordHasher.Hash(password), Roles.Admin, LanguageService.Default));
        await db.SaveChangesAsync();
    }
}
