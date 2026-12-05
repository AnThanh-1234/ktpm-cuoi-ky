using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Events;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Integration;
using Ecommerce.Api.Modules.Cart;
using Ecommerce.Api.Modules.Catalog;
using Ecommerce.Api.Modules.Identity;
using Ecommerce.Api.Modules.Inventory;
using Ecommerce.Api.Modules.Notification;
using Ecommerce.Api.Modules.Ordering;
using Ecommerce.Api.Modules.Payment;
using Ecommerce.Api.Modules.Promotion;
using Ecommerce.Api.Modules.Review;
using Ecommerce.Api.Modules.Shipping;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// --- Hạ tầng dùng chung (A) ---
builder.Services
    .AddControllers(o =>
    {
        o.Filters.Add<ValidationFilter>();                              // DataAnnotations -> 422 theo trường
        o.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true; // chỉ [Required] tường minh mới bắt buộc
    })
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(null, false)))
    .ConfigureApiBehaviorOptions(o => o.SuppressModelStateInvalidFilter = true);   // ValidationFilter thay thế

builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ILanguage, LanguageService>();

// FE (Next.js) gọi thẳng API với cookie => cần CORS có credentials.
var origins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:4000"];
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()
    .SetPreflightMaxAge(TimeSpan.FromMinutes(10))));   // trình duyệt nhớ preflight, bớt 1 request OPTIONS mỗi lần gọi

builder.Services.AddEventBus();
builder.Services.AddEventHandlersFromAssembly(typeof(Program).Assembly);

builder.Services.AddScoped<DomainEventInterceptor>();
builder.Services.AddScoped<DomainEventTransactionInterceptor>();
builder.Services.AddDbContext<AppDbContext>((sp, opt) => opt
    .UseNpgsql(builder.Configuration.GetConnectionString("Default"),
        npgsql => npgsql.MigrationsHistoryTable("__ef_migrations_history"))
    .AddInterceptors(
        sp.GetRequiredService<DomainEventInterceptor>(),
        sp.GetRequiredService<DomainEventTransactionInterceptor>()));

// --- Đăng ký module: mỗi chủ module thêm 1 dòng AddXxxModule() ở đây ---
builder.Services.AddIdentityModule(builder.Configuration);   // A
builder.Services.AddCatalogModule(builder.Configuration);    // B
builder.Services.AddInventoryModule(builder.Configuration);  // B
builder.Services.AddCartModule(builder.Configuration);       // C
builder.Services.AddPromotionModule(builder.Configuration);  // C
builder.Services.AddOrderingModule(builder.Configuration);   // D
builder.Services.AddPaymentModule(builder.Configuration);    // D
builder.Services.AddShippingModule(builder.Configuration);   // E
builder.Services.AddNotificationModule(builder.Configuration); // E
builder.Services.AddReviewModule(builder.Configuration);       // A (module bổ sung)
builder.Services.AddIntegrationKit(builder.Configuration);   // E (AppMode=Mock)

var app = builder.Build();

app.UseExceptionHandler();
app.UseApiStatusCodeResponses();                         // 401/403/404 trống cũng trả khung lỗi chuẩn
if (app.Environment.IsDevelopment()) app.MapOpenApi();   // /openapi/v1.json

app.UseCors();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/health", () => Results.Ok(new { status = "ok", mode = app.Configuration["AppMode"] }));
app.MapControllers();

await app.InitializeIdentityAsync();   // migrate (Development) + seed Admin
await app.SeedDevDataAsync();          // dữ liệu mẫu (Development): người bán, danh mục, sản phẩm
app.Run();

public partial class Program;   // cho WebApplicationFactory trong tests
