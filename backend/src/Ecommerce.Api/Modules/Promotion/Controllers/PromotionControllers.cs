using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Modules.Promotion.Controllers;

public sealed record VoucherResponse(int StatusCode, string Message, VoucherDto Data);
public sealed record VoucherListResponse(int StatusCode, string Message, IReadOnlyList<VoucherDto> Data);
public sealed record PromotionPreviewResponse(int StatusCode, string Message, PromotionPreview Data);
public sealed record CustomerVoucherResponse(int StatusCode, string Message, CustomerVoucherDto Data);
public sealed record CustomerVoucherListResponse(int StatusCode, string Message, IReadOnlyList<CustomerVoucherDto> Data);

[Route("admin/vouchers")]
[Authorize(Roles = Roles.Admin)]
public sealed class AdminVouchersController(VoucherAdminService vouchers) : ApiControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(VoucherListResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> List(CancellationToken ct) => Success(await vouchers.ListAsync(ct));

    [HttpGet("{code}")]
    [ProducesResponseType(typeof(VoucherResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Get(string code, CancellationToken ct) => Success(await vouchers.GetAsync(code, ct));

    [HttpPost]
    [ProducesResponseType(typeof(VoucherResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Create(CreateVoucherRequest request, CancellationToken ct)
        => Created(await vouchers.CreateAsync(request.Code!, request, ct));

    [HttpPut("{code}")]
    [ProducesResponseType(typeof(VoucherResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Update(string code, VoucherRequest request, CancellationToken ct)
        => Updated(await vouchers.UpdateAsync(code, request, ct));

    [HttpDelete("{code}")]
    public async Task<IActionResult> Remove(string code, CancellationToken ct)
    {
        await vouchers.DeleteAsync(code, ct);
        return Deleted();
    }
}

[Route("promotions")]
[Authorize(Roles = Roles.Customer)]
public sealed class PromotionsController(PromotionPreviewService previews, ICurrentUser user) : ApiControllerBase
{
    [HttpPost("apply")]
    [ProducesResponseType(typeof(PromotionPreviewResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Apply(ApplyPromotionRequest request, CancellationToken ct)
        => Success(await previews.ApplyAsync(user.Id, request, ct));
}

[Route("promotions/vouchers")]
[Authorize(Roles = Roles.Customer)]
public sealed class CustomerVouchersController(CustomerVoucherService vouchers, ICurrentUser user) : ApiControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(CustomerVoucherListResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> List(CancellationToken ct) => Success(await vouchers.ListAsync(user.Id, false, ct));

    [HttpGet("saved")]
    [ProducesResponseType(typeof(CustomerVoucherListResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Saved(CancellationToken ct) => Success(await vouchers.ListAsync(user.Id, true, ct));

    [HttpPost("claim")]
    [ProducesResponseType(typeof(CustomerVoucherResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> Claim(ClaimVoucherRequest request, CancellationToken ct)
        => Success(await vouchers.ClaimAsync(user.Id, request.Code, ct));
}
