namespace Ecommerce.Api.Modules.Identity.Services;

/// <summary>
/// Cookie phiên (httpOnly). Tên khớp <c>frontend/src/proxy.ts</c>: proxy coi "có một trong hai cookie" là đã đăng nhập.
/// FE (localhost:4000) và BE (localhost:5119) cùng host nên cookie dùng chung được; SameSite=Lax chặn CSRF cross-site.
/// </summary>
public static class AuthCookies
{
    public const string Access = "APP_TOKEN";
    public const string Refresh = "APP_TOKEN_REFRESH";

    public static void Append(HttpResponse res, AuthResult r, TokenService tokens)
    {
        // Cookie sống bằng thời hạn refresh (không phải 15 phút): khi JWT bên trong hết hạn, trình duyệt vẫn gửi nó
        // để BE trả 401 MSE00037 (hết hạn) và FE tự gọi refresh-token. Nếu cookie hết hạn cùng JWT thì BE chỉ thấy
        // "không có token" (MSE00014) và FE sẽ đá người dùng về trang đăng nhập dù phiên refresh vẫn còn hiệu lực.
        Set(res, Access, r.AccessToken, tokens.RefreshLifetime);
        Set(res, Refresh, r.RefreshToken, tokens.RefreshLifetime);
    }

    public static void Clear(HttpResponse res)
    {
        res.Cookies.Delete(Access, Options(res, null));
        res.Cookies.Delete(Refresh, Options(res, null));
    }

    private static void Set(HttpResponse res, string name, string value, TimeSpan life)
        => res.Cookies.Append(name, value, Options(res, life));

    private static CookieOptions Options(HttpResponse res, TimeSpan? life) => new()
    {
        HttpOnly = true,
        Secure = res.HttpContext.Request.IsHttps,
        SameSite = SameSiteMode.Lax,
        Path = "/",
        MaxAge = life,
    };
}
