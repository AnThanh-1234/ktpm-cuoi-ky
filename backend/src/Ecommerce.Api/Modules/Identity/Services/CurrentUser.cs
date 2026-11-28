using Ecommerce.Api.Modules.Identity.Contracts;

namespace Ecommerce.Api.Modules.Identity.Services;

public sealed class CurrentUser(IHttpContextAccessor http) : ICurrentUser
{
    private System.Security.Claims.ClaimsPrincipal? Principal => http.HttpContext?.User;

    public bool IsAuthenticated => Principal?.Identity?.IsAuthenticated == true;

    public Guid Id => Guid.TryParse(Principal?.FindFirst("sub")?.Value, out var id) ? id : Guid.Empty;

    public string Role => Principal?.FindFirst("role")?.Value ?? "";
}
