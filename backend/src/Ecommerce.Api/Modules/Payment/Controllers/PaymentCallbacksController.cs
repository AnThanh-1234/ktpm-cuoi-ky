using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Payment.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Modules.Payment.Controllers;

[Route("payments")]
[AllowAnonymous]
public sealed class PaymentCallbacksController(IPaymentService payments) : ApiControllerBase
{
    /// <summary>Mock/sandbox provider callback. Real Momo must verify its signature before processing.</summary>
    [HttpPost("{method}/callback")]
    [ProducesResponseType(typeof(Responsive), StatusCodes.Status200OK)]
    public async Task<IActionResult> Callback(
        string method,
        [FromBody, Required] Dictionary<string, string>? data,
        CancellationToken ct)
    {
        if (data is null)
            throw ApiException.BadRequest(MessageCodes.BadBody);
        await payments.HandleCallbackAsync(method, data, ct);
        return Success();
    }
}
