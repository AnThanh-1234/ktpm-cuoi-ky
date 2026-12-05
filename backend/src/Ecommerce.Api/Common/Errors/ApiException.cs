using System.Text.Json.Serialization;
using Ecommerce.Api.Common.Languages;

namespace Ecommerce.Api.Common.Errors;

public sealed record ApiError(
    string Code,
    string? Message = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<string>? Param = null);

public class ApiException : Exception
{
    public object Messages { get; }
    public int StatusCode { get; }

    public ApiException(object messages, int statusCode = StatusCodes.Status422UnprocessableEntity)
        : base(messages is ApiError e ? e.Code : "ApiException")
    {
        Messages = messages;
        StatusCode = statusCode;
    }

    private static ApiError Err(string code, string[] items)
        => new(code, null, items.Length > 0 ? items : null);

    public static ApiException NotFound(string item)
        => new(Err(MessageCodes.NotFoundItem, [item]), StatusCodes.Status404NotFound);

    public static ApiException NotFoundWithCode(string code, params string[] items)
        => new(Err(code, items), StatusCodes.Status404NotFound);

    public static ApiException Conflict()
        => new(Err(MessageCodes.Conflict, []), StatusCodes.Status409Conflict);

    public static ApiException ConflictWithCode(string code, params string[] items)
        => new(Err(code, items), StatusCodes.Status409Conflict);

    public static ApiException Forbidden()
        => new(Err(MessageCodes.Forbidden, []), StatusCodes.Status403Forbidden);

    public static ApiException ForbiddenField(string field, string code, params string[] items)
        => new(new Dictionary<string, object?> { [field] = Err(code, items) }, StatusCodes.Status403Forbidden);

    public static ApiException BadRequest(string code, params string[] items)
        => new(Err(code, items), StatusCodes.Status400BadRequest);

    public static ApiException FieldError(string field, string code, params string[] items)
        => new(new Dictionary<string, object?> { [field] = Err(code, items) });

    public static ApiException FieldErrors(
        IDictionary<string, ApiError> fields, IDictionary<string, object?>? extra = null)
    {
        var msg = new Dictionary<string, object?>(extra ?? new Dictionary<string, object?>());
        foreach (var (field, err) in fields) msg[field] = err;
        return new ApiException(msg);
    }

    public static ApiException Unauthorized(string field, string code, params string[] items)
        => new(new Dictionary<string, object?> { [field] = Err(code, items) }, StatusCodes.Status401Unauthorized);

    public static ApiException TokenExpired()
        => Unauthorized("token", MessageCodes.Expired, "token");

    public static ApiException Unauthenticated()
        => Unauthorized("token", MessageCodes.Unauthenticated);

    public static ApiException AccountLocked()
        => Unauthorized("user", MessageCodes.AccountLocked);
}
