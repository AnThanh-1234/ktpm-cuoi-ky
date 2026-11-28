namespace Ecommerce.Api.Modules.Catalog;

/// <summary>B: đăng ký service của Catalog. Được gọi từ Program.cs.</summary>
public static class CatalogModule
{
    public static IServiceCollection AddCatalogModule(this IServiceCollection services, IConfiguration config)
    {
        // TODO(B): services.AddScoped<ICatalogService, CatalogService>();
        return services;
    }
}
