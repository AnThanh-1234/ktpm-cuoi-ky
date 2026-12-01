using System.Text.RegularExpressions;
using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;

namespace Ecommerce.Api.Modules.Catalog.Services;

/// <summary>
/// Kiểm tra hợp lệ ảnh sản phẩm (magic bytes, dung lượng, đuôi tệp, URL tin cậy).
/// Tách khỏi <see cref="IProductImageStorage"/> theo SRP/ISP/OCP để mọi backend lưu trữ (Local, S3, GCS) dùng chung luật kiểm tra.
/// </summary>
public interface IProductImageValidator
{
    Task<string> ValidateUploadFileAsync(IFormFile file, CancellationToken ct = default);
    void ValidateImageUrls(string? imageUrl, IEnumerable<string>? imageUrls);
    bool TryGetContentType(string fileName, out string contentType);
    bool IsSafeLocalUrl(string url);
}

public sealed partial class ProductImageValidator : IProductImageValidator
{
    public const long MaxImageBytes = 5 * 1024 * 1024;
    public const string PublicPrefix = "/uploads/products/";

    private sealed record ImageFormatRule(string ContentType, Func<byte[], int, bool> MatchesMagicBytes);

    // Mở rộng định dạng ảnh mới chỉ cần thêm 1 dòng quy tắc vào bảng này (OCP).
    private static readonly Dictionary<string, ImageFormatRule> FormatRules = new(StringComparer.OrdinalIgnoreCase)
    {
        [".jpg"] = new("image/jpeg", IsJpeg),
        [".jpeg"] = new("image/jpeg", IsJpeg),
        [".png"] = new("image/png", IsPng),
        [".gif"] = new("image/gif", IsGif),
        [".webp"] = new("image/webp", IsWebp),
    };

    [GeneratedRegex(@"^/uploads/products/[a-fA-F0-9]{32}\.(jpg|jpeg|png|webp|gif)$", RegexOptions.Compiled)]
    private static partial Regex SafeLocalUrlRegex();

    [GeneratedRegex(@"^[a-fA-F0-9]{32}\.(jpg|jpeg|png|webp|gif)$", RegexOptions.Compiled)]
    private static partial Regex SafeFileNameRegex();

    public async Task<string> ValidateUploadFileAsync(IFormFile file, CancellationToken ct = default)
    {
        var ext = Path.GetExtension(file.FileName)?.ToLowerInvariant() ?? "";
        if (file.Length <= 0
            || file.Length > MaxImageBytes
            || !FormatRules.TryGetValue(ext, out var rule)
            || string.IsNullOrWhiteSpace(file.ContentType)
            || !file.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
        {
            throw ApiException.BadRequest(MessageCodes.BadBody);
        }

        await using var probe = file.OpenReadStream();
        var header = new byte[12];
        var read = 0;
        while (read < header.Length)
        {
            var n = await probe.ReadAsync(header.AsMemory(read, header.Length - read), ct);
            if (n == 0) break;
            read += n;
        }

        if (!rule.MatchesMagicBytes(header, read))
            throw ApiException.BadRequest(MessageCodes.BadBody);

        return ext;
    }

    public void ValidateImageUrls(string? imageUrl, IEnumerable<string>? imageUrls)
    {
        if (!string.IsNullOrWhiteSpace(imageUrl) && !IsAllowedImageUrl(imageUrl.Trim()))
            throw ApiException.FieldError("imageUrl", MessageCodes.EnterCorrect, "imageUrls");

        if (imageUrls is null) return;

        foreach (var raw in imageUrls)
        {
            if (string.IsNullOrWhiteSpace(raw)) continue;
            if (!IsAllowedImageUrl(raw.Trim()))
                throw ApiException.FieldError("imageUrls", MessageCodes.EnterCorrect, "imageUrls");
        }
    }

    public bool TryGetContentType(string fileName, out string contentType)
    {
        contentType = "application/octet-stream";
        if (string.IsNullOrWhiteSpace(fileName) || !SafeFileNameRegex().IsMatch(fileName))
            return false;

        var ext = Path.GetExtension(fileName);
        if (!FormatRules.TryGetValue(ext, out var rule))
            return false;

        contentType = rule.ContentType;
        return true;
    }

    public bool IsSafeLocalUrl(string url) => SafeLocalUrlRegex().IsMatch(url);

    private bool IsAllowedImageUrl(string url)
    {
        if (url.Length > 500) return false;
        if (IsSafeLocalUrl(url)) return true;
        return Uri.TryCreate(url, UriKind.Absolute, out var uri)
            && string.Equals(uri.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase);
    }

    private static bool IsJpeg(byte[] h, int n)
        => n >= 3 && h[0] == 0xFF && h[1] == 0xD8 && h[2] == 0xFF;

    private static bool IsPng(byte[] h, int n)
        => n >= 8 && h[0] == 0x89 && h[1] == 0x50 && h[2] == 0x4E && h[3] == 0x47
           && h[4] == 0x0D && h[5] == 0x0A && h[6] == 0x1A && h[7] == 0x0A;

    private static bool IsGif(byte[] h, int n)
        => n >= 6 && h[0] == 0x47 && h[1] == 0x49 && h[2] == 0x46 && h[3] == 0x38
           && (h[4] == 0x37 || h[4] == 0x39) && h[5] == 0x61;

    private static bool IsWebp(byte[] h, int n)
        => n >= 12 && h[0] == 0x52 && h[1] == 0x49 && h[2] == 0x46 && h[3] == 0x46
           && h[8] == 0x57 && h[9] == 0x45 && h[10] == 0x42 && h[11] == 0x50;
}
