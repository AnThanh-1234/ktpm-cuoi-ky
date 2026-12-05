namespace Ecommerce.Api.Modules.Identity.Services;

public static class PasswordHasher
{
    public const int DefaultWorkFactor = 11;
    private static int _workFactor = DefaultWorkFactor;

    public static void Configure(int workFactor) => _workFactor = Math.Clamp(workFactor, 4, 14);

    public static string Hash(string password) => BCrypt.Net.BCrypt.HashPassword(password, _workFactor);

    public static bool Verify(string password, string hash) => BCrypt.Net.BCrypt.Verify(password, hash);
}
