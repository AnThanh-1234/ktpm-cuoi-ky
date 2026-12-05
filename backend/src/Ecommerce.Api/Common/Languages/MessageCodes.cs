namespace Ecommerce.Api.Common.Languages;

/// <summary>Mã thông điệp, trùng với <c>Lang.message.*</c> ở frontend. Mã MSE10xxx là mã riêng của shop.</summary>
public static class MessageCodes
{
    // Validation
    public const string Required = "MSE00001";
    public const string Incorrect = "MSE00002";
    public const string InvalidFormat = "MSE00003";
    public const string MinLength = "MSE00006";
    public const string MaxLength = "MSE00007";
    public const string NotMatch = "MSE00008";
    public const string WeakPassword = "MSE00009";
    public const string BadCredentials = "MSE00010";
    public const string EnterCorrect = "MSE00032";
    public const string AlreadyExists = "MSE00033";
    public const string LengthBetween = "MSE00035";
    public const string OutOfRange = "MSE00042";
    public const string InvalidChars = "MSE00206";

    // HTTP / hệ thống
    public const string Unauthenticated = "MSE00014";
    public const string Forbidden = "MSE00015";
    public const string ServerError = "MSE00016";
    public const string BadBody = "MSE00017";
    public const string NotFoundResource = "MSE00022";
    public const string Conflict = "MSE00023";
    public const string NotFoundItem = "MSE00024";
    public const string TooManyRequests = "MSE00028";
    public const string Expired = "MSE00037";        // FE dùng mã này để tự refresh token
    public const string SomethingWrong = "MSE00053";
    public const string AccountLocked = "MSE00087";  // FE dùng mã này để đá về trang đăng nhập

    // Shop
    public const string OutOfStock = "MSE10001";
    public const string InvalidVoucher = "MSE10002";
    public const string InvalidTransition = "MSE10003";
    public const string EmptyCart = "MSE10004";
    public const string InvalidPaymentCallback = "MSE10005";
    public const string NotPurchased = "MSE10006";

    // Thành công
    public const string Success = "MSI00001";
    public const string Deleted = "MSI00002";
    public const string Updated = "MSI00003";
    public const string Created = "MSI00004";
}
