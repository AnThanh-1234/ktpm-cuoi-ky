using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Paging;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Notification.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Notification.Controllers;

[Route("notifications")]
[Authorize]
public sealed class NotificationsController(INotificationService notifications, ICurrentUser user)
    : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] PageOptions query, CancellationToken ct)
        => Success(await notifications.ListForUserAsync(user.Id, query, ct));

    [HttpPost("{id:guid}/read")]
    public async Task<IActionResult> MarkRead(Guid id, CancellationToken ct)
    {
        await notifications.MarkReadAsync(user.Id, id, ct);
        return Updated();
    }
}
