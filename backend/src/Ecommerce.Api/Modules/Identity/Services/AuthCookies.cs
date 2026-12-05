namespace Ecommerce.Api.Modules.Identity.Services;

public static class AuthCookies
{
    public const string Access = "APP_TOKEN";
    public const string Refresh = "APP_TOKEN_REFRESH";

    public static void Append(HttpResponse res, AuthResult r, TokenService tokens)
    {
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
