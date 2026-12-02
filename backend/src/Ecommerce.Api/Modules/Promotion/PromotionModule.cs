using System.Text.Json.Nodes;
using Ecommerce.Api.Modules.Promotion.Contracts;
using Ecommerce.Api.Modules.Promotion.Services;
using Ecommerce.Api.Modules.Promotion.Strategies;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.OpenApi;

namespace Ecommerce.Api.Modules.Promotion;

public static class PromotionModule
{
    public static IServiceCollection AddPromotionModule(this IServiceCollection services, IConfiguration config)
    {
        services.Configure<OpenApiOptions>("v1", options => options.AddSchemaTransformer((schema, context, _) =>
        {
            // MVC uses a string enum converter, but the OpenAPI exporter uses separate JSON options.
            if (context.JsonTypeInfo.Type == typeof(VoucherDiscountKind))
            {
                schema.Type = JsonSchemaType.String;
                schema.Format = null;
                schema.Enum = Enum.GetNames<VoucherDiscountKind>()
                    .Select(name => (JsonNode)JsonValue.Create(name)!).ToArray();
            }
            return Task.CompletedTask;
        }));
        services.TryAddSingleton(TimeProvider.System);
        services.AddSingleton<IVoucherDiscountStrategy, FixedVoucherDiscount>();
        services.AddSingleton<IVoucherDiscountStrategy, PercentageVoucherDiscount>();
        services.AddScoped<IPromotionService, PromotionService>();
        services.AddScoped<ICustomerVoucherCheckout, CustomerVoucherCheckout>();
        services.AddScoped<VoucherAdminService>();
        services.AddScoped<CustomerVoucherService>();
        services.AddScoped<PromotionPreviewService>();
        services.AddHostedService<DevelopmentVoucherSeeder>();
        return services;
    }
}
