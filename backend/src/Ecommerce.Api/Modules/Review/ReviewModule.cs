using Ecommerce.Api.Modules.Review.Services;

namespace Ecommerce.Api.Modules.Review;

public static class ReviewModule
{
    public static IServiceCollection AddReviewModule(this IServiceCollection services, IConfiguration config)
    {
        services.AddSingleton(TimeProvider.System);
        services.AddScoped<ReviewService>();
        return services;
    }
}
