namespace Ecommerce.Api.Modules.Identity.Services;

/// <summary>
/// Băm mật khẩu bằng BCrypt. Work factor đọc từ <c>Auth:BcryptWorkFactor</c> (mặc định 11, đặt 10 ở Development
/// để đăng nhập nhanh hơn ~2 lần). Hash cũ vẫn xác thực được vì factor nằm trong chính chuỗi hash.
/// </summary>
public static class PasswordHasher
{
    public const int DefaultWorkFactor = 11;
    private static int _workFactor = DefaultWorkFactor;

    public static void Configure(int workFactor) => _workFactor = Math.Clamp(workFactor, 4, 14);

    public static string Hash(string password) => BCrypt.Net.BCrypt.HashPassword(password, _workFactor);

    public static bool Verify(string password, string hash) => BCrypt.Net.BCrypt.Verify(password, hash);
}
