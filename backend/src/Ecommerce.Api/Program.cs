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

builder.Services
    .AddControllers(o =>
    {
        o.Filters.Add<ValidationFilter>();
        o.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
    })
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(null, false)))
    .ConfigureApiBehaviorOptions(o => o.SuppressModelStateInvalidFilter = true);

builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ILanguage, LanguageService>();

var origins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:4000"];
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()
    .SetPreflightMaxAge(TimeSpan.FromMinutes(10))));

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

builder.Services.AddIdentityModule(builder.Configuration);
builder.Services.AddCatalogModule(builder.Configuration);
builder.Services.AddInventoryModule(builder.Configuration);
builder.Services.AddCartModule(builder.Configuration);
builder.Services.AddPromotionModule(builder.Configuration);
builder.Services.AddOrderingModule(builder.Configuration);
builder.Services.AddPaymentModule(builder.Configuration);
builder.Services.AddShippingModule(builder.Configuration);
builder.Services.AddNotificationModule(builder.Configuration);
builder.Services.AddReviewModule(builder.Configuration);
builder.Services.AddIntegrationKit(builder.Configuration);

var app = builder.Build();

app.UseExceptionHandler();
app.UseApiStatusCodeResponses();
if (app.Environment.IsDevelopment()) app.MapOpenApi();

app.UseCors();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/health", () => Results.Ok(new { status = "ok", mode = app.Configuration["AppMode"] }));
app.MapControllers();

await app.InitializeIdentityAsync();
await app.SeedDevDataAsync();
app.Run();

public partial class Program;
