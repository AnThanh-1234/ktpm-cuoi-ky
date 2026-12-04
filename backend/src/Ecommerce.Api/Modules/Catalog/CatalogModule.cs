using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Catalog.Services;

namespace Ecommerce.Api.Modules.Catalog;

/// <summary>B: đăng ký service của Catalog. Được gọi từ Program.cs.</summary>
public static class CatalogModule
{
    /// <summary>Đăng ký các service, validator và storage của module Catalog vào DI container.</summary>
    public static IServiceCollection AddCatalogModule(this IServiceCollection services, IConfiguration config)
    {
        services.AddSingleton<IProductVariantValidator, ProductVariantValidator>();
        services.AddSingleton<IProductImageValidator, ProductImageValidator>();
        services.AddSingleton<IProductImageStorage, LocalProductImageStorage>();
        services.AddScoped<CatalogService>();
        services.AddScoped<ICatalogService>(sp => sp.GetRequiredService<CatalogService>());
        return services;
    }
}
