using System.Reflection;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Ecommerce.Api.Common.Languages;

/// <summary>
/// Dịch mã thông điệp (MSExxxxx / MSIxxxxx) và nhãn trường (items). Cùng cấu trúc <c>message</c>/<c>items</c>
/// với file en.json/vi.json của frontend, nên FE và BE dùng chung một bộ mã.
/// </summary>
public interface ILanguage
{
    string Code { get; }
    /// <summary>Thông điệp theo mã; {n} được thay bằng nhãn trong items nếu có, không thì giữ nguyên giá trị.</summary>
    string Get(string code, params string[] param);
    string GetItem(string key);
}

public sealed partial class LanguageService(IHttpContextAccessor http) : ILanguage
{
    public const string Vi = "vi";
    public const string En = "en";
    public const string Default = Vi;

    private sealed record Catalog(Dictionary<string, string> Messages, Dictionary<string, string> Items);

    private static readonly Lazy<Dictionary<string, Catalog>> Catalogs = new(() => new()
    {
        [Vi] = Load(Vi),
        [En] = Load(En),
    });

    private static Catalog Load(string lang)
    {
        var asm = typeof(LanguageService).Assembly;
        using var stream = asm.GetManifestResourceStream($"lang.{lang}.json")!;
        using var doc = JsonDocument.Parse(stream);
        return new Catalog(Section(doc, "message"), Section(doc, "items"));
    }

    private static Dictionary<string, string> Section(JsonDocument doc, string name)
        => doc.RootElement.GetProperty(name).EnumerateObject().ToDictionary(p => p.Name, p => p.Value.GetString()!);

    /// <summary>Ngôn ngữ của request: query <c>?lang=</c>, rồi header Accept-Language; mặc định vi.</summary>
    public string Code => Resolve(http.HttpContext);

    public static string Resolve(HttpContext? ctx)
    {
        var raw = ctx?.Request.Query["lang"].FirstOrDefault()
                  ?? ctx?.Request.Headers.AcceptLanguage.FirstOrDefault();
        if (string.IsNullOrWhiteSpace(raw)) return Default;
        var primary = raw.Split(',', ';')[0].Trim().ToLowerInvariant();
        if (primary.StartsWith(En)) return En;
        if (primary.StartsWith(Vi)) return Vi;
        return Default;
    }

    public string Get(string code, params string[] param)
    {
        var cat = Catalogs.Value[Code];
        var text = cat.Messages.GetValueOrDefault(code) ?? code;
        if (param.Length == 0) return text;
        return Placeholder().Replace(text, m =>
        {
            var i = int.Parse(m.Groups[1].Value);
            if (i >= param.Length) return m.Value;
            var key = param[i];
            return cat.Items.GetValueOrDefault(key) ?? key;
        });
    }

    public string GetItem(string key) => Catalogs.Value[Code].Items.GetValueOrDefault(key) ?? key;

    [GeneratedRegex(@"\{(\d+)\}")]
    private static partial Regex Placeholder();
}
