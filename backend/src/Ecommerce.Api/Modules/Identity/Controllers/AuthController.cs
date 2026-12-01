using System.ComponentModel.DataAnnotations;
using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Identity.Controllers;

public sealed class RegisterRequest
{
    [Required, StringLength(100)] public string? Name { get; set; }
    [Required, EmailAddress, StringLength(255)] public string? Email { get; set; }
    [Required, StrongPassword] public string? Password { get; set; }
    [Required, Compare(nameof(Password))] public string? ConfirmPassword { get; set; }
    /// <summary>Tùy chọn: Customer (mặc định) hoặc Seller.</summary>
    public string? Role { get; set; }
}

public sealed class LoginRequest
{
    [Required, EmailAddress, StringLength(255)] public string? Email { get; set; }
    [Required] public string? Password { get; set; }
}

[Route("auth")]
public sealed class AuthController(AuthService auth, TokenService tokens, ILanguage lang) : ApiControllerBase
{
    [HttpPost("register"), AllowAnonymous]
    public async Task<IActionResult> Register(RegisterRequest req, CancellationToken ct)
    {
        var result = await auth.RegisterAsync(
            req.Name!, req.Email!, req.Password!, req.Role, lang.Code, ct);
        AuthCookies.Append(Response, result, tokens);
        return Created(result);
    }

    [HttpPost("login"), AllowAnonymous]
    public async Task<IActionResult> Login(LoginRequest req, CancellationToken ct)
    {
        var result = await auth.LoginAsync(req.Email!, req.Password!, ct);
        AuthCookies.Append(Response, result, tokens);
        return Success(result);
    }

    /// <summary>FE gọi khi gặp 401 token hết hạn (GET) rồi gửi lại request ban đầu.</summary>
    [HttpGet("refresh-token"), HttpPost("refresh-token"), AllowAnonymous]
    public async Task<IActionResult> Refresh(CancellationToken ct)
    {
        try
        {
            var result = await auth.RefreshAsync(Request.Cookies[AuthCookies.Refresh], ct);
            AuthCookies.Append(Response, result, tokens);
            return Success(result);
        }
        catch (ApiException ex)
        {
            // Xóa cookie phiên đã hỏng/hết hạn và trả trực tiếp Responsive lỗi
            // (không re-throw vì ExceptionHandlerMiddleware sẽ gọi Response.Clear() làm mất header Set-Cookie).
            AuthCookies.Clear(Response);
            return StatusCode(ex.StatusCode, new Responsive
            {
                StatusCode = ex.StatusCode,
                Message = ApiExceptionHandler.Render(ex.Messages, lang),
            });
        }
    }

    [HttpPost("logout"), AllowAnonymous]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        await auth.LogoutAsync(Request.Cookies[AuthCookies.Refresh], ct);
        AuthCookies.Clear(Response);
        return Success();
    }
}

public sealed class LanguageRequest
{
    [Required] public string? Language { get; set; }
}

[Route("user/profile")]
[Authorize]
public sealed class ProfileController(AuthService auth, ICurrentUser me) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
        => Success(await auth.GetProfileAsync(me.Id, ct));

    [HttpPut("~/user/language")]
    public async Task<IActionResult> SetLanguage(LanguageRequest req, CancellationToken ct)
        => Updated(await auth.SetLanguageAsync(me.Id, req.Language, ct));
}

[Route("admin/users")]
[Authorize(Roles = Roles.Admin)]
public sealed class AdminUsersController(UserAdminService users, ICurrentUser me) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] UserListQuery query, CancellationToken ct)
        => Success(await users.ListAsync(query, ct));

    [HttpPost("{id:guid}/lock")]
    public async Task<IActionResult> Lock(Guid id, CancellationToken ct)
    {
        await users.SetLockedAsync(id, true, me.Id, ct);
        return Updated();
    }

    [HttpPost("{id:guid}/unlock")]
    public async Task<IActionResult> Unlock(Guid id, CancellationToken ct)
    {
        await users.SetLockedAsync(id, false, me.Id, ct);
        return Updated();
    }
}
