using System.Collections;
using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Reflection;
using System.Text.Json;
using Ecommerce.Api.Common.Languages;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace Ecommerce.Api.Common.Errors;

/// <summary>
/// Kiểm tra DTO bằng DataAnnotations và trả 422 theo trường: <c>{ field: { code, message, param } }</c>.
/// Mỗi trường chỉ báo lỗi đầu tiên (Required trước). <c>param[0]</c> luôn là khóa nhãn trường
/// (vd "email") để FE dịch qua <c>Lang.items</c>. Body JSON hỏng → 400 MSE00017.
/// </summary>
public sealed class ValidationFilter : IAsyncActionFilter
{
    private const int MaxDepth = 4;

    public async Task OnActionExecutionAsync(ActionExecutingContext ctx, ActionExecutionDelegate next)
    {
        // JSON sai cú pháp / sai kiểu: lỗi do formatter (khóa "$..." hoặc tên tham số body), không phải lỗi giá trị.
        var bodyParams = ctx.ActionDescriptor.Parameters
            .Where(p => p.BindingInfo?.BindingSource == BindingSource.Body)
            .Select(p => p.Name).ToHashSet();
        var badBody = ctx.ModelState.Any(kv => kv.Value is { Errors.Count: > 0 }
            && (kv.Key.StartsWith('$') || bodyParams.Contains(kv.Key)
                || kv.Value.Errors.Any(e => e.Exception is not null)));
        if (badBody)
            throw new ApiException(new ApiError(MessageCodes.BadBody), StatusCodes.Status400BadRequest);

        var errors = new Dictionary<string, object?>();
        foreach (var arg in ctx.ActionArguments.Values)
            if (arg is not null && IsComplex(arg.GetType()))
                Validate(arg, errors, 0);

        // Lỗi bind kiểu đơn giản (query/route), vd ?page=abc, mà chưa có lỗi theo trường.
        foreach (var (key, entry) in ctx.ModelState)
        {
            if (entry.Errors.Count == 0 || key.Length == 0 || key.Contains('.') || key.Contains('[')) continue;
            var name = Camel(key);
            if (!errors.ContainsKey(name)) errors[name] = new ApiError(MessageCodes.EnterCorrect, null, [name]);
        }

        if (errors.Count > 0) throw new ApiException(errors);
        await next();
    }

    private static void Validate(object obj, Dictionary<string, object?> errors, int depth)
    {
        if (depth > MaxDepth) return;

        foreach (var prop in obj.GetType().GetProperties(BindingFlags.Public | BindingFlags.Instance))
        {
            if (prop.GetIndexParameters().Length > 0 || !prop.CanRead) continue;
            var key = Camel(prop.Name);
            var value = prop.GetValue(obj);

            var ctx = new ValidationContext(obj) { MemberName = prop.Name, DisplayName = key };
            var failed = prop.GetCustomAttributes<ValidationAttribute>(true)
                .OrderBy(a => a is RequiredAttribute ? 0 : 1)
                .FirstOrDefault(a => a.GetValidationResult(value, ctx) is not null);

            if (failed is not null)
            {
                errors[key] = Map(failed, key);
                continue;
            }

            if (value is null) continue;

            if (value is IEnumerable list and not string)
            {
                var nested = new Dictionary<string, object?>();
                var i = 0;
                foreach (var item in list)
                {
                    if (item is not null && IsComplex(item.GetType()))
                    {
                        var inner = new Dictionary<string, object?>();
                        Validate(item, inner, depth + 1);
                        if (inner.Count > 0) nested[i.ToString(CultureInfo.InvariantCulture)] = inner;
                    }
                    i++;
                }
                if (nested.Count > 0) errors[key] = nested;
            }
            else if (IsComplex(value.GetType()))
            {
                var inner = new Dictionary<string, object?>();
                Validate(value, inner, depth + 1);
                if (inner.Count > 0) errors[key] = inner;
            }
        }
    }

    private static ApiError Map(ValidationAttribute a, string key) => a switch
    {
        RequiredAttribute => new(MessageCodes.Required, null, [key]),
        EmailAddressAttribute => new(MessageCodes.EnterCorrect, null, [key]),
        StrongPasswordAttribute => new(MessageCodes.WeakPassword),
        MinLengthAttribute m => new(MessageCodes.MinLength, null, [key, N(m.Length)]),
        MaxLengthAttribute m => new(MessageCodes.MaxLength, null, [key, N(m.Length)]),
        StringLengthAttribute { MinimumLength: > 0 } s
            => new(MessageCodes.LengthBetween, null, [key, N(s.MinimumLength), N(s.MaximumLength)]),
        StringLengthAttribute s => new(MessageCodes.MaxLength, null, [key, N(s.MaximumLength)]),
        RangeAttribute r => new(MessageCodes.OutOfRange, null,
            [key, Convert.ToString(r.Minimum, CultureInfo.InvariantCulture)!, Convert.ToString(r.Maximum, CultureInfo.InvariantCulture)!]),
        CompareAttribute c => new(MessageCodes.NotMatch, null, [key, Camel(c.OtherProperty)]),
        _ => new(MessageCodes.EnterCorrect, null, [key]),
    };

    private static string N(int n) => n.ToString(CultureInfo.InvariantCulture);
    private static string Camel(string s) => JsonNamingPolicy.CamelCase.ConvertName(s);

    private static bool IsComplex(Type t)
        => t.IsClass && t != typeof(string) && !t.IsArray
           && t.Namespace is not null && !t.Namespace.StartsWith("System", StringComparison.Ordinal);
}

/// <summary>Mật khẩu 8–16 ký tự có chữ hoa, chữ thường, số và ký tự đặc biệt (trùng <c>isPassword</c> ở FE).</summary>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Parameter)]
public sealed partial class StrongPasswordAttribute : ValidationAttribute
{
    public override bool IsValid(object? value)
        => value is null || (value is string s && Pattern().IsMatch(s));

    [System.Text.RegularExpressions.GeneratedRegex(@"^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.*[A-Z])(?=.*[a-z]).{8,16}$")]
    private static partial System.Text.RegularExpressions.Regex Pattern();
}
