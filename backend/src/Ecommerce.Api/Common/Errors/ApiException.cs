using System.Text.Json.Serialization;
using Ecommerce.Api.Common.Languages;

namespace Ecommerce.Api.Common.Errors;

/// <summary>Một lỗi: <c>{ code, message, param }</c>. FE dịch lại theo <c>code</c> + <c>param</c>.</summary>
public sealed record ApiError(
    string Code,
    string? Message = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] IReadOnlyList<string>? Param = null);

/// <summary>
/// Lỗi trả về cho client theo đúng hợp đồng của SSR:
/// <list type="bullet">
/// <item>422 (mặc định) — lỗi theo trường: <c>{ field: { code, message, param } }</c></item>
/// <item>400/403/404/409 — lỗi nghiệp vụ: <c>{ code, message, param }</c></item>
/// <item>401 — <c>{ token|user: { code, message } }</c> (FE phân biệt hết hạn token và tài khoản bị khóa)</item>
/// </list>
/// Thông điệp được dịch ở <see cref="ApiExceptionHandler"/> theo ngôn ngữ của request, nên code nghiệp vụ
/// (State, Facade...) có thể ném lỗi mà không cần biết ngôn ngữ.
/// </summary>
public class ApiException : Exception
{
    /// <summary>Hoặc <see cref="ApiError"/>, hoặc từ điển trường → (ApiError | từ điển lồng nhau | dữ liệu kèm).</summary>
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

    /// <summary>404: {0} không tồn tại. <paramref name="item"/> là khóa trong items (vd "product").</summary>
    public static ApiException NotFound(string item)
        => new(Err(MessageCodes.NotFoundItem, [item]), StatusCodes.Status404NotFound);

    public static ApiException NotFoundWithCode(string code, params string[] items)
        => new(Err(code, items), StatusCodes.Status404NotFound);

    /// <summary>409: dữ liệu đã bị người khác sửa.</summary>
    public static ApiException Conflict()
        => new(Err(MessageCodes.Conflict, []), StatusCodes.Status409Conflict);

    public static ApiException ConflictWithCode(string code, params string[] items)
        => new(Err(code, items), StatusCodes.Status409Conflict);

    public static ApiException Forbidden()
        => new(Err(MessageCodes.Forbidden, []), StatusCodes.Status403Forbidden);

    /// <summary>403 gắn với một trường, vd <c>{ role: {...} }</c>.</summary>
    public static ApiException ForbiddenField(string field, string code, params string[] items)
        => new(new Dictionary<string, object?> { [field] = Err(code, items) }, StatusCodes.Status403Forbidden);

    /// <summary>400 nghiệp vụ (vd hết hàng, voucher sai, chuyển trạng thái đơn không hợp lệ).</summary>
    public static ApiException BadRequest(string code, params string[] items)
        => new(Err(code, items), StatusCodes.Status400BadRequest);

    /// <summary>422 cho một trường: <c>{ field: { code, message, param } }</c>.</summary>
    public static ApiException FieldError(string field, string code, params string[] items)
        => new(new Dictionary<string, object?> { [field] = Err(code, items) });

    /// <summary>422 cho nhiều trường độc lập, kèm dữ liệu phụ <paramref name="extra"/> nếu cần.</summary>
    public static ApiException FieldErrors(
        IDictionary<string, ApiError> fields, IDictionary<string, object?>? extra = null)
    {
        var msg = new Dictionary<string, object?>(extra ?? new Dictionary<string, object?>());
        foreach (var (field, err) in fields) msg[field] = err;
        return new ApiException(msg);
    }

    /// <summary>401 gắn với một trường (token | user).</summary>
    public static ApiException Unauthorized(string field, string code, params string[] items)
        => new(new Dictionary<string, object?> { [field] = Err(code, items) }, StatusCodes.Status401Unauthorized);

    /// <summary>401 token hết hạn → FE tự gọi refresh-token rồi gọi lại request.</summary>
    public static ApiException TokenExpired()
        => Unauthorized("token", MessageCodes.Expired, "token");

    /// <summary>401 chưa đăng nhập / token sai.</summary>
    public static ApiException Unauthenticated()
        => Unauthorized("token", MessageCodes.Unauthenticated);

    /// <summary>401 tài khoản bị khóa → FE đá về đăng nhập kèm thông báo.</summary>
    public static ApiException AccountLocked()
        => Unauthorized("user", MessageCodes.AccountLocked);
}
