using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Payment.Contracts;
using Ecommerce.Api.Modules.Payment.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using System.ComponentModel.DataAnnotations;

namespace Ecommerce.Api.Modules.Payment.Controllers;

[Route("payments")]
[AllowAnonymous]
public sealed class PaymentCallbacksController(
    IPaymentService payments,
    IConfiguration configuration,
    IWebHostEnvironment environment) : ApiControllerBase
{
    /// <summary>Mock/sandbox provider callback. Real Momo must verify its signature before processing.</summary>
    [HttpPost("{method}/callback")]
    [ProducesResponseType(typeof(Responsive), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Callback(
        string method,
        [FromBody, Required] Dictionary<string, string>? data,
        CancellationToken ct)
    {
        if (!MockPaymentCallbackPolicy.IsEnabled(configuration["AppMode"], environment.IsDevelopment()))
            return NotFound();

        if (data is null)
            throw ApiException.BadRequest(MessageCodes.BadBody);
        await payments.HandleCallbackAsync(method, data, ct);
        return Success();
    }
}
