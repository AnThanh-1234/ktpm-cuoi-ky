using System.Text.Json.Serialization;
using Ecommerce.Api.Common.Languages;
using Microsoft.AspNetCore.Mvc;

namespace Ecommerce.Api.Common.Errors;

/// <summary>Khung response chung cho cả thành công lẫn lỗi: <c>{ statusCode, message, data }</c>.</summary>
public sealed class Responsive
{
    public int StatusCode { get; init; } = StatusCodes.Status200OK;
    public object Message { get; init; } = "";

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public object? Data { get; init; }
}

/// <summary>Base cho controller: trả về đúng khung <see cref="Responsive"/> với thông điệp MSI đã dịch.</summary>
[ApiController]
public abstract class ApiControllerBase : ControllerBase
{
    private ILanguage Lang => HttpContext.RequestServices.GetRequiredService<ILanguage>();

    private IActionResult Reply(int status, string code, object? data) =>
        new ObjectResult(new Responsive { StatusCode = status, Message = Lang.Get(code), Data = data })
        { StatusCode = status };

    protected IActionResult Success(object? data = null, string code = MessageCodes.Success)
        => Reply(StatusCodes.Status200OK, code, data);

    protected IActionResult Created(object? data = null) => Success(data, MessageCodes.Created);
    protected IActionResult Updated(object? data = null) => Success(data, MessageCodes.Updated);
    protected IActionResult Deleted(object? data = null) => Success(data, MessageCodes.Deleted);
}
