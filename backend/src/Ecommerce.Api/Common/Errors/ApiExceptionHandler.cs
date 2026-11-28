using System.Text.Json;
using Ecommerce.Api.Common.Languages;
using Microsoft.AspNetCore.Diagnostics;

namespace Ecommerce.Api.Common.Errors;

/// <summary>Điểm duy nhất biến mọi lỗi thành <see cref="Responsive"/>, để FE chỉ cần một bộ xử lý.</summary>
public sealed class ApiExceptionHandler(ILogger<ApiExceptionHandler> log) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        if (ex is OperationCanceledException && ctx.RequestAborted.IsCancellationRequested) return true;

        var lang = ctx.RequestServices.GetRequiredService<ILanguage>();
        Responsive body;

        switch (ex)
        {
            case ApiException api:
                body = new() { StatusCode = api.StatusCode, Message = Render(api.Messages, lang) };
                break;

            // Body không phải JSON hợp lệ / sai kiểu.
            case BadHttpRequestException or JsonException:
                body = new() { StatusCode = 400, Message = Render(new ApiError(MessageCodes.BadBody), lang) };
                break;

            default:
                log.LogError(ex, "Lỗi không xử lý: {Path}", ctx.Request.Path);
                body = new() { StatusCode = 500, Message = Render(new ApiError(MessageCodes.SomethingWrong), lang) };
                break;
        }

        await Write(ctx, body, ct);
        return true;
    }

    /// <summary>Ghi response lỗi (dùng chung cho exception và status code trống như 401/403/404).</summary>
    public static async Task Write(HttpContext ctx, Responsive body, CancellationToken ct = default)
    {
        ctx.Response.StatusCode = body.StatusCode;
        await ctx.Response.WriteAsJsonAsync(body, ct);
    }

    /// <summary>Điền <c>message</c> đã dịch vào mọi <see cref="ApiError"/> (kể cả lồng nhau); dữ liệu kèm giữ nguyên.</summary>
    public static object Render(object messages, ILanguage lang) => messages switch
    {
        ApiError e => e with { Message = e.Message ?? lang.Get(e.Code, e.Param?.ToArray() ?? []) },
        IDictionary<string, object?> d => d.ToDictionary(kv => kv.Key, kv => (object?)RenderOrKeep(kv.Value, lang)),
        _ => messages,
    };

    private static object? RenderOrKeep(object? v, ILanguage lang)
        => v is ApiError or IDictionary<string, object?> ? Render(v, lang) : v;
}

public static class ApiStatusCodeResponses
{
    /// <summary>Response trống 401/403/404/... cũng trả đúng khung lỗi (thay vì body rỗng).</summary>
    public static IApplicationBuilder UseApiStatusCodeResponses(this IApplicationBuilder app)
        => app.UseStatusCodePages(async sc =>
        {
            var ctx = sc.HttpContext;
            var status = ctx.Response.StatusCode;
            var lang = ctx.RequestServices.GetRequiredService<ILanguage>();

            object message = status switch
            {
                StatusCodes.Status401Unauthorized => new Dictionary<string, object?>
                    { ["token"] = new ApiError(MessageCodes.Unauthenticated) },
                StatusCodes.Status403Forbidden => new ApiError(MessageCodes.Forbidden),
                StatusCodes.Status404NotFound => new ApiError(MessageCodes.NotFoundResource),
                >= 500 => new ApiError(MessageCodes.SomethingWrong),
                _ => new ApiError(MessageCodes.BadBody),
            };

            await ApiExceptionHandler.Write(ctx,
                new Responsive { StatusCode = status, Message = ApiExceptionHandler.Render(message, lang) });
        });
}
