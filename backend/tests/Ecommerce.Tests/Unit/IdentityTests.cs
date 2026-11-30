using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Entities;
using Ecommerce.Api.Modules.Identity.Services;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Ecommerce.Tests.Unit;

public class IdentityTests
{
    private const string AdminEmail = "admin@shop.local";
    private const string AdminPassword = "Admin@123456";
    private const string Password = "Abcdef1!";

    public class UserRegisteredRecorder
    {
        public List<UserRegisteredEvent> Events { get; } = [];
    }

    public class OnRegistered(UserRegisteredRecorder rec) : IEventHandler<UserRegisteredEvent>
    {
        public Task HandleAsync(UserRegisteredEvent e, CancellationToken ct) { rec.Events.Add(e); return Task.CompletedTask; }
    }

    private readonly WebApplicationFactory<Program> _factory;

    public IdentityTests()
    {
        _factory = TestHost.Create(s =>
        {
            s.AddSingleton<UserRegisteredRecorder>();
            s.AddScoped<IEventHandler<UserRegisteredEvent>, OnRegistered>();
        });
    }

    // ---------- helpers ----------
    private HttpClient NewClient() => _factory.CreateClient();   // mỗi client có cookie jar riêng

    private static string NewEmail() => $"u{Guid.NewGuid():N}@test.com";

    private static async Task<JsonElement> Json(HttpResponseMessage r) => await r.Content.ReadFromJsonAsync<JsonElement>();

    private static Task<HttpResponseMessage> Post(HttpClient c, string url, object? body = null, string lang = "vi")
    {
        var req = new HttpRequestMessage(HttpMethod.Post, url) { Content = JsonContent.Create(body ?? new { }) };
        req.Headers.AcceptLanguage.ParseAdd(lang);
        return c.SendAsync(req);
    }

    private static object RegisterBody(string email, string role = "Customer") => new
    { name = "Nguyễn An", email, password = Password, confirmPassword = Password, role };

    private static async Task<JsonElement> Register(HttpClient c, string email, string role = "Customer")
    {
        var r = await Post(c, "/auth/register", RegisterBody(email, role));
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        return await Json(r);
    }

    private static async Task<JsonElement> Login(HttpClient c, string email, string password = Password)
    {
        var r = await Post(c, "/auth/login", new { email, password });
        return await Json(r);
    }

    private async Task<HttpClient> LoggedIn(string email, string password)
    {
        var c = NewClient();
        var j = await Login(c, email, password);
        Assert.Equal(200, j.GetProperty("statusCode").GetInt32());
        return c;
    }

    private static string Code(JsonElement body, params string[] path)
    {
        var e = body.GetProperty("message");
        foreach (var p in path) e = e.GetProperty(p);
        return e.GetProperty("code").GetString()!;
    }

    // ---------- register ----------
    [Fact]
    public async Task Register_creates_the_user_sets_httpOnly_cookies_and_raises_the_event()
    {
        var c = NewClient();
        var email = NewEmail();
        var r = await Post(c, "/auth/register", RegisterBody(email));
        var j = await Json(r);

        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        Assert.Equal("Đã tạo mới.", j.GetProperty("message").GetString());
        var data = j.GetProperty("data");
        Assert.False(string.IsNullOrEmpty(data.GetProperty("accessToken").GetString()));
        Assert.True(data.GetProperty("expiresInRefreshToken").GetInt32() > 0);
        Assert.Equal(email, data.GetProperty("user").GetProperty("email").GetString());
        Assert.Equal(Roles.Customer, data.GetProperty("user").GetProperty("role").GetString());
        Assert.Equal("vi", data.GetProperty("user").GetProperty("language").GetString());

        var cookies = r.Headers.GetValues("Set-Cookie").ToList();
        Assert.Contains(cookies, x => x.StartsWith("APP_TOKEN=") && x.Contains("httponly", StringComparison.OrdinalIgnoreCase));
        Assert.Contains(cookies, x => x.StartsWith("APP_TOKEN_REFRESH=") && x.Contains("httponly", StringComparison.OrdinalIgnoreCase));

        // Hồi quy: cookie access token phải sống bằng thời hạn refresh (7 ngày), không phải 15 phút của JWT,
        // nếu không BE không bao giờ thấy token "hết hạn" (MSE00037) và FE không tự refresh được.
        var access = cookies.Single(x => x.StartsWith("APP_TOKEN="));
        var maxAge = int.Parse(System.Text.RegularExpressions.Regex.Match(access, @"max-age=(\d+)", System.Text.RegularExpressions.RegexOptions.IgnoreCase).Groups[1].Value);
        Assert.True(maxAge >= 6 * 24 * 3600, $"max-age={maxAge}");

        // Observer: UserRegisteredEvent được phát sau khi commit
        var rec = _factory.Services.GetRequiredService<UserRegisteredRecorder>();
        Assert.Contains(rec.Events, e => e.Email == email);
    }

    [Fact]
    public async Task Register_with_english_header_stores_en_language()
    {
        var r = await Post(NewClient(), "/auth/register", RegisterBody(NewEmail()), "en");
        var j = await Json(r);
        Assert.Equal("en", j.GetProperty("data").GetProperty("user").GetProperty("language").GetString());
    }

    [Fact]
    public async Task Register_duplicate_email_is_422_on_email()
    {
        var email = NewEmail();
        await Register(NewClient(), email);

        var r = await Post(NewClient(), "/auth/register", RegisterBody(email.ToUpperInvariant()));
        var j = await Json(r);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        Assert.Equal(MessageCodes.AlreadyExists, Code(j, "email"));
        Assert.Equal("email đã tồn tại.", j.GetProperty("message").GetProperty("email").GetProperty("message").GetString());
    }

    [Fact]
    public async Task Register_empty_form_reports_every_field()
    {
        var r = await Post(NewClient(), "/auth/register", new { });
        var j = await Json(r);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        foreach (var f in new[] { "name", "email", "password", "confirmPassword" })
            Assert.Equal(MessageCodes.Required, Code(j, f));
    }

    [Fact]
    public async Task Register_rejects_weak_password_and_mismatch()
    {
        var weak = await Json(await Post(NewClient(), "/auth/register",
            new { name = "A", email = NewEmail(), password = "weak", confirmPassword = "weak" }));
        Assert.Equal(MessageCodes.WeakPassword, Code(weak, "password"));

        var mismatch = await Json(await Post(NewClient(), "/auth/register",
            new { name = "A", email = NewEmail(), password = Password, confirmPassword = "Different1!" }));
        Assert.Equal(MessageCodes.NotMatch, Code(mismatch, "confirmPassword"));
    }

    [Fact]
    public async Task Register_cannot_pick_the_Admin_role()
    {
        var r = await Post(NewClient(), "/auth/register", RegisterBody(NewEmail(), "Admin"));
        var j = await Json(r);
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        Assert.Equal(MessageCodes.EnterCorrect, Code(j, "role"));
    }

    [Fact]
    public async Task Register_as_Seller_is_allowed()
    {
        var j = await Register(NewClient(), NewEmail(), "Seller");
        Assert.Equal(Roles.Seller, j.GetProperty("data").GetProperty("user").GetProperty("role").GetString());
    }

    // ---------- login ----------
    [Fact]
    public async Task Login_succeeds_and_profile_works_with_the_cookie()
    {
        var email = NewEmail();
        await Register(NewClient(), email);

        var c = NewClient();
        var j = await Login(c, email.ToUpperInvariant());   // email không phân biệt hoa thường
        Assert.Equal(200, j.GetProperty("statusCode").GetInt32());

        var me = await Json(await c.GetAsync("/user/profile"));
        Assert.Equal(email, me.GetProperty("data").GetProperty("email").GetString());
    }

    [Fact]
    public async Task Login_wrong_password_and_unknown_email_give_the_same_422_emailPassword()
    {
        var email = NewEmail();
        await Register(NewClient(), email);

        var wrongPw = await Post(NewClient(), "/auth/login", new { email, password = "Wrong123!" });
        var unknown = await Post(NewClient(), "/auth/login", new { email = NewEmail(), password = Password });

        foreach (var r in new[] { wrongPw, unknown })
        {
            Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
            var j = await Json(r);
            Assert.Equal(MessageCodes.BadCredentials, Code(j, "emailPassword"));
            Assert.Equal("Email hoặc mật khẩu không đúng.",
                j.GetProperty("message").GetProperty("emailPassword").GetProperty("message").GetString());
        }
    }

    [Fact]
    public async Task Login_missing_fields_is_422_per_field()
    {
        var r = await Post(NewClient(), "/auth/login", new { email = "not-an-email" });
        var j = await Json(r);
        Assert.Equal(MessageCodes.EnterCorrect, Code(j, "email"));
        Assert.Equal(MessageCodes.Required, Code(j, "password"));
    }

    // ---------- bảo vệ route / token ----------
    [Fact]
    public async Task Profile_without_login_is_401_unauthenticated()
    {
        var r = await NewClient().GetAsync("/user/profile");
        var j = await Json(r);
        Assert.Equal(HttpStatusCode.Unauthorized, r.StatusCode);
        Assert.Equal(401, j.GetProperty("statusCode").GetInt32());
        Assert.Equal(MessageCodes.Unauthenticated, Code(j, "token"));
    }

    [Fact]
    public async Task Expired_access_token_is_401_with_MSE00037_so_the_FE_refreshes()
    {
        var jwt = _factory.Services.GetRequiredService<IOptions<JwtOptions>>().Value;
        // Token hợp lệ về chữ ký nhưng đã hết hạn 10 phút trước (phát hành 20 phút trước).
        var expired = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = jwt.Issuer,
            Audience = jwt.Audience,
            IssuedAt = DateTime.UtcNow.AddMinutes(-20),
            NotBefore = DateTime.UtcNow.AddMinutes(-20),
            Expires = DateTime.UtcNow.AddMinutes(-10),
            SigningCredentials = new SigningCredentials(TokenService.SigningKey(jwt), SecurityAlgorithms.HmacSha256),
            Claims = new Dictionary<string, object> { ["sub"] = Guid.NewGuid().ToString(), ["role"] = Roles.Customer },
        });

        var req = new HttpRequestMessage(HttpMethod.Get, "/user/profile");
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", expired);
        var r = await NewClient().SendAsync(req);

        Assert.Equal(HttpStatusCode.Unauthorized, r.StatusCode);
        Assert.Equal(MessageCodes.Expired, Code(await Json(r), "token"));
    }

    [Fact]
    public async Task Refresh_rotates_the_token_and_the_old_one_stops_working()
    {
        var email = NewEmail();
        var reg = await Register(NewClient(), email);
        var oldRefresh = reg.GetProperty("data").GetProperty("refreshToken").GetString()!;

        var plain = _factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        HttpRequestMessage Refresh(string token)
        {
            var q = new HttpRequestMessage(HttpMethod.Get, "/auth/refresh-token");
            q.Headers.Add("Cookie", $"APP_TOKEN_REFRESH={token}");
            return q;
        }

        var ok = await plain.SendAsync(Refresh(oldRefresh));
        var okJson = await Json(ok);
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        Assert.NotEqual(oldRefresh, okJson.GetProperty("data").GetProperty("refreshToken").GetString());

        var reused = await plain.SendAsync(Refresh(oldRefresh));   // dùng lại token cũ
        Assert.Equal(HttpStatusCode.Unauthorized, reused.StatusCode);
        Assert.Equal(MessageCodes.Unauthenticated, Code(await Json(reused), "token"));
    }

    [Fact]
    public async Task Refresh_without_cookie_is_401()
    {
        var r = await NewClient().GetAsync("/auth/refresh-token");
        Assert.Equal(HttpStatusCode.Unauthorized, r.StatusCode);
    }

    [Fact]
    public async Task Refresh_with_invalid_cookie_returns_401_and_clears_auth_cookies()
    {
        var plain = _factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        var req = new HttpRequestMessage(HttpMethod.Get, "/auth/refresh-token");
        req.Headers.Add("Cookie", "APP_TOKEN=stale-jwt; APP_TOKEN_REFRESH=corrupted-refresh-token");

        var res = await plain.SendAsync(req);

        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        Assert.Equal(MessageCodes.Unauthenticated, Code(await Json(res), "token"));
        var setCookies = res.Headers.GetValues("Set-Cookie").ToList();
        Assert.Contains(setCookies, c => c.StartsWith("APP_TOKEN=") && c.Contains("expires=Thu, 01 Jan 1970", StringComparison.OrdinalIgnoreCase));
        Assert.Contains(setCookies, c => c.StartsWith("APP_TOKEN_REFRESH=") && c.Contains("expires=Thu, 01 Jan 1970", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task Logout_revokes_the_refresh_token_and_clears_cookies()
    {
        var email = NewEmail();
        var reg = await Register(NewClient(), email);
        var refresh = reg.GetProperty("data").GetProperty("refreshToken").GetString()!;

        var c = await LoggedIn(email, Password);
        var r = await Post(c, "/auth/logout");
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        Assert.Contains(r.Headers.GetValues("Set-Cookie"), x => x.StartsWith("APP_TOKEN=;") || x.StartsWith("APP_TOKEN=\"\"") || x.Contains("expires=Thu, 01 Jan 1970"));

        // Đăng nhập lại đã xoay refresh token; token cũ từ lúc đăng ký không còn hiệu lực.
        var plain = _factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        var q = new HttpRequestMessage(HttpMethod.Get, "/auth/refresh-token");
        q.Headers.Add("Cookie", $"APP_TOKEN_REFRESH={refresh}");
        Assert.Equal(HttpStatusCode.Unauthorized, (await plain.SendAsync(q)).StatusCode);
    }

    // ---------- admin ----------
    [Fact]
    public async Task Admin_users_requires_login_then_the_Admin_role()
    {
        Assert.Equal(HttpStatusCode.Unauthorized, (await NewClient().GetAsync("/admin/users")).StatusCode);

        var email = NewEmail();
        await Register(NewClient(), email);
        var customer = await LoggedIn(email, Password);
        var r = await customer.GetAsync("/admin/users");
        Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);
        Assert.Equal(MessageCodes.Forbidden, (await Json(r)).GetProperty("message").GetProperty("code").GetString());
    }

    [Fact]
    public async Task Seeded_admin_can_list_and_filter_users()
    {
        var email = NewEmail();
        await Register(NewClient(), email, "Seller");
        var admin = await LoggedIn(AdminEmail, AdminPassword);

        var j = await Json(await admin.GetAsync($"/admin/users?keyword={email}&role=Seller"));
        var data = j.GetProperty("data");
        Assert.Equal(1, data.GetProperty("totalItem").GetInt32());
        Assert.Equal(1, data.GetProperty("page").GetInt32());
        Assert.Equal(1, data.GetProperty("totalPage").GetInt32());
        Assert.False(data.GetProperty("hasNextPage").GetBoolean());
        Assert.False(data.GetProperty("hasPreviousPage").GetBoolean());
        Assert.Equal(email, data.GetProperty("data")[0].GetProperty("email").GetString());
        Assert.False(data.GetProperty("data")[0].GetProperty("isLocked").GetBoolean());
    }

    [Fact]
    public async Task Locking_blocks_login_and_existing_sessions_and_unlocking_restores_them()
    {
        var email = NewEmail();
        var reg = await Register(NewClient(), email);
        var id = reg.GetProperty("data").GetProperty("user").GetProperty("id").GetString();
        var victim = await LoggedIn(email, Password);
        var admin = await LoggedIn(AdminEmail, AdminPassword);

        Assert.Equal(HttpStatusCode.OK, (await Post(admin, $"/admin/users/{id}/lock")).StatusCode);

        // đăng nhập mới bị chặn: 401 dưới khóa "user" + MSE00087
        var login = await Post(NewClient(), "/auth/login", new { email, password = Password });
        Assert.Equal(HttpStatusCode.Unauthorized, login.StatusCode);
        Assert.Equal(MessageCodes.AccountLocked, Code(await Json(login), "user"));

        // phiên đang mở (token còn hạn) cũng bị chặn ngay
        var profile = await victim.GetAsync("/user/profile");
        Assert.Equal(HttpStatusCode.Unauthorized, profile.StatusCode);
        Assert.Equal(MessageCodes.AccountLocked, Code(await Json(profile), "user"));

        Assert.Equal(HttpStatusCode.OK, (await Post(admin, $"/admin/users/{id}/unlock")).StatusCode);
        Assert.Equal(200, (await Login(NewClient(), email)).GetProperty("statusCode").GetInt32());
    }

    // ---------- ngôn ngữ ----------
    [Fact]
    public async Task Language_can_be_changed_and_is_persisted_in_the_profile()
    {
        var email = NewEmail();
        await Register(NewClient(), email);
        var c = await LoggedIn(email, Password);

        var r = await c.PutAsJsonAsync("/user/language", new { language = "en" });
        var j = await Json(r);
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        Assert.Equal("en", j.GetProperty("data").GetProperty("language").GetString());

        var me = await Json(await c.GetAsync("/user/profile"));
        Assert.Equal("en", me.GetProperty("data").GetProperty("language").GetString());
    }

    [Fact]
    public async Task Language_rejects_unsupported_values_and_requires_login()
    {
        var email = NewEmail();
        await Register(NewClient(), email);
        var c = await LoggedIn(email, Password);

        var bad = await c.PutAsJsonAsync("/user/language", new { language = "fr" });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, bad.StatusCode);
        Assert.Equal(MessageCodes.EnterCorrect, Code(await Json(bad), "language"));

        var empty = await c.PutAsJsonAsync("/user/language", new { });
        Assert.Equal(MessageCodes.Required, Code(await Json(empty), "language"));

        var guest = await NewClient().PutAsJsonAsync("/user/language", new { language = "en" });
        Assert.Equal(HttpStatusCode.Unauthorized, guest.StatusCode);
    }

    [Fact]
    public async Task Admin_cannot_lock_themselves_and_unknown_user_is_404()
    {
        var admin = await LoggedIn(AdminEmail, AdminPassword);
        var me = await Json(await admin.GetAsync("/user/profile"));
        var myId = me.GetProperty("data").GetProperty("id").GetString();

        Assert.Equal(HttpStatusCode.Forbidden, (await Post(admin, $"/admin/users/{myId}/lock")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await Post(admin, $"/admin/users/{Guid.NewGuid()}/lock")).StatusCode);
    }
}
