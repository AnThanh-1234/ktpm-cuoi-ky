using System.ComponentModel.DataAnnotations;
using System.Net;
using System.Net.Http.Json;
using System.Reflection;
using System.Text;
using System.Text.Json;
using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace Ecommerce.Tests.Unit;

/// <summary>Controller chỉ có trong test: tạo ra từng loại lỗi để kiểm tra khung response.</summary>
[Route("__probe")]
public class ProbeController : ApiControllerBase
{
    public class LoginDto
    {
        [Required, EmailAddress] public string? Email { get; set; }
        [Required, StrongPassword] public string? Password { get; set; }
        [Required, StringLength(50, MinimumLength = 2)] public string? Name { get; set; }
        [Range(1, 10)] public int Quantity { get; set; } = 1;
        public List<LineDto> Lines { get; set; } = [];
    }

    public class LineDto { [Required] public string? Sku { get; set; } }

    [HttpPost("login")] public IActionResult Login(LoginDto dto) => Success(new { ok = true });
    [HttpPost("create")] public IActionResult Create(LoginDto dto) => Created(new { id = 1 });
    [HttpGet("not-found")] public IActionResult NotFoundProduct() => throw ApiException.NotFound("product");
    [HttpGet("transition")] public IActionResult Transition() => throw ApiException.BadRequest(MessageCodes.InvalidTransition, "Delivered", "Cancel");
    [HttpGet("expired")] public IActionResult Expired() => throw ApiException.TokenExpired();
    [HttpGet("locked")] public IActionResult Locked() => throw ApiException.AccountLocked();
    [HttpGet("field")] public IActionResult Field() => throw ApiException.FieldError("email", MessageCodes.AlreadyExists, "email");
    [HttpGet("boom")] public IActionResult Boom() => throw new InvalidOperationException("secret internal detail");
    [HttpGet("page")] public IActionResult Page([FromQuery] int page) => Success(page);
}

public class ErrorContractTests
{
    private readonly HttpClient _http;

    public ErrorContractTests()
    {
        _http = TestHost.Create(s =>
            s.AddControllers().AddApplicationPart(typeof(ProbeController).Assembly)).CreateClient();
    }

    private static async Task<JsonElement> Body(HttpResponseMessage r)
        => (await r.Content.ReadFromJsonAsync<JsonElement>());

    private Task<HttpResponseMessage> Send(HttpMethod m, string url, object? body = null, string lang = "vi")
    {
        var req = new HttpRequestMessage(m, url);
        req.Headers.AcceptLanguage.ParseAdd(lang);
        if (body is not null) req.Content = JsonContent.Create(body);
        return _http.SendAsync(req);
    }

    private static readonly object ValidBody = new
    {
        email = "a@b.com", password = "Abcdef1!", name = "An", quantity = 2,
        lines = new[] { new { sku = "X" } },
    };

    [Fact]
    public async Task Success_uses_the_standard_envelope_and_translated_message()
    {
        var r = await Send(HttpMethod.Post, "/__probe/login", ValidBody);
        var j = await Body(r);
        Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        Assert.Equal(200, j.GetProperty("statusCode").GetInt32());
        Assert.Equal("Thực hiện thành công.", j.GetProperty("message").GetString());
        Assert.True(j.GetProperty("data").GetProperty("ok").GetBoolean());
    }

    [Fact]
    public async Task Created_uses_MSI00004()
    {
        var j = await Body(await Send(HttpMethod.Post, "/__probe/create", ValidBody));
        Assert.Equal("Đã tạo mới.", j.GetProperty("message").GetString());
    }

    [Fact]
    public async Task Missing_fields_return_422_with_a_code_per_field()
    {
        var r = await Send(HttpMethod.Post, "/__probe/login", new { });
        var m = (await Body(r)).GetProperty("message");

        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        var email = m.GetProperty("email");
        Assert.Equal(MessageCodes.Required, email.GetProperty("code").GetString());
        Assert.Equal(["email"], email.GetProperty("param").EnumerateArray().Select(x => x.GetString()));
        Assert.Equal("Vui lòng nhập email.", email.GetProperty("message").GetString());
        Assert.Equal(MessageCodes.Required, m.GetProperty("password").GetProperty("code").GetString());
        Assert.Equal(MessageCodes.Required, m.GetProperty("name").GetProperty("code").GetString());
    }

    [Fact]
    public async Task Message_follows_Accept_Language()
    {
        var m = (await Body(await Send(HttpMethod.Post, "/__probe/login", new { }, "en"))).GetProperty("message");
        Assert.Equal("The email field is required.", m.GetProperty("email").GetProperty("message").GetString());
    }

    [Theory]
    [InlineData("not-an-email", "Abcdef1!", "An", 1, "email", MessageCodes.EnterCorrect)]
    [InlineData("a@b.com", "weak", "An", 1, "password", MessageCodes.WeakPassword)]
    [InlineData("a@b.com", "Abcdef1!", "A", 1, "name", MessageCodes.LengthBetween)]
    [InlineData("a@b.com", "Abcdef1!", "An", 99, "quantity", MessageCodes.OutOfRange)]
    public async Task Rule_violations_map_to_the_right_code(string email, string pw, string name, int qty, string field, string code)
    {
        var r = await Send(HttpMethod.Post, "/__probe/login", new { email, password = pw, name, quantity = qty });
        var m = (await Body(r)).GetProperty("message");
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        Assert.Equal(code, m.GetProperty(field).GetProperty("code").GetString());
        Assert.Single(m.EnumerateObject());   // chỉ trường sai mới có lỗi
    }

    [Fact]
    public async Task Nested_list_errors_are_keyed_by_index()
    {
        var r = await Send(HttpMethod.Post, "/__probe/login", new
        {
            email = "a@b.com", password = "Abcdef1!", name = "An", lines = new object[] { new { sku = "ok" }, new { } },
        });
        var m = (await Body(r)).GetProperty("message");
        Assert.Equal(MessageCodes.Required, m.GetProperty("lines").GetProperty("1").GetProperty("sku").GetProperty("code").GetString());
    }

    [Fact]
    public async Task Malformed_json_is_400_MSE00017()
    {
        var req = new HttpRequestMessage(HttpMethod.Post, "/__probe/login")
        { Content = new StringContent("{ not json", Encoding.UTF8, "application/json") };
        var r = await _http.SendAsync(req);
        var m = (await Body(r)).GetProperty("message");
        Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
        Assert.Equal(MessageCodes.BadBody, m.GetProperty("code").GetString());
    }

    [Fact]
    public async Task Bad_query_value_is_422_on_that_field()
    {
        var r = await Send(HttpMethod.Get, "/__probe/page?page=abc");
        var m = (await Body(r)).GetProperty("message");
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        Assert.Equal(MessageCodes.EnterCorrect, m.GetProperty("page").GetProperty("code").GetString());
    }

    [Fact]
    public async Task NotFound_is_404_with_item_label_param()
    {
        var r = await Send(HttpMethod.Get, "/__probe/not-found");
        var m = (await Body(r)).GetProperty("message");
        Assert.Equal(HttpStatusCode.NotFound, r.StatusCode);
        Assert.Equal(MessageCodes.NotFoundItem, m.GetProperty("code").GetString());
        Assert.Equal("sản phẩm được chỉ định không tồn tại.", m.GetProperty("message").GetString());
    }

    [Fact]
    public async Task Business_rule_error_is_400_with_params()
    {
        var r = await Send(HttpMethod.Get, "/__probe/transition");
        var m = (await Body(r)).GetProperty("message");
        Assert.Equal(HttpStatusCode.BadRequest, r.StatusCode);
        Assert.Equal(MessageCodes.InvalidTransition, m.GetProperty("code").GetString());
        Assert.Equal("Không thể hủy đơn hàng đang ở trạng thái đã giao.", m.GetProperty("message").GetString());
    }

    [Fact]
    public async Task Expired_token_is_401_under_token_key()
    {
        var r = await Send(HttpMethod.Get, "/__probe/expired");
        var m = (await Body(r)).GetProperty("message");
        Assert.Equal(HttpStatusCode.Unauthorized, r.StatusCode);
        Assert.Equal(MessageCodes.Expired, m.GetProperty("token").GetProperty("code").GetString());
    }

    [Fact]
    public async Task Locked_account_is_401_under_user_key()
    {
        var m = (await Body(await Send(HttpMethod.Get, "/__probe/locked"))).GetProperty("message");
        Assert.Equal(MessageCodes.AccountLocked, m.GetProperty("user").GetProperty("code").GetString());
    }

    [Fact]
    public async Task Explicit_field_error_is_422()
    {
        var r = await Send(HttpMethod.Get, "/__probe/field");
        var m = (await Body(r)).GetProperty("message");
        Assert.Equal(HttpStatusCode.UnprocessableEntity, r.StatusCode);
        Assert.Equal("email đã tồn tại.", m.GetProperty("email").GetProperty("message").GetString());
    }

    [Fact]
    public async Task Unhandled_exception_is_500_without_leaking_details()
    {
        var r = await Send(HttpMethod.Get, "/__probe/boom");
        var text = await r.Content.ReadAsStringAsync();
        Assert.Equal(HttpStatusCode.InternalServerError, r.StatusCode);
        Assert.Contains(MessageCodes.SomethingWrong, text);
        Assert.DoesNotContain("secret internal detail", text);
    }

    [Fact]
    public async Task Unknown_route_gets_the_standard_404_body()
    {
        var r = await Send(HttpMethod.Get, "/no/such/route");
        var j = await Body(r);
        Assert.Equal(HttpStatusCode.NotFound, r.StatusCode);
        Assert.Equal(404, j.GetProperty("statusCode").GetInt32());
        Assert.Equal(MessageCodes.NotFoundResource, j.GetProperty("message").GetProperty("code").GetString());
    }
}

public class LanguageCatalogTests
{
    private static HashSet<string> Keys(string lang, string section)
    {
        var asm = typeof(LanguageService).Assembly;
        using var doc = JsonDocument.Parse(asm.GetManifestResourceStream($"lang.{lang}.json")!);
        return doc.RootElement.GetProperty(section).EnumerateObject().Select(p => p.Name).ToHashSet();
    }

    [Theory]
    [InlineData("message")]
    [InlineData("items")]
    public void Vi_and_En_have_identical_keys(string section)
        => Assert.Equal(Keys("en", section).Order(), Keys("vi", section).Order());

    [Fact]
    public void Every_MessageCode_exists_in_the_catalog()
    {
        var codes = typeof(MessageCodes).GetFields(BindingFlags.Public | BindingFlags.Static)
            .Select(f => (string)f.GetRawConstantValue()!);
        var en = Keys("en", "message");
        Assert.All(codes, c => Assert.Contains(c, en));
    }
}
