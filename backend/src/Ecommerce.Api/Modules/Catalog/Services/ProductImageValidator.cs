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
    /// <summary>Kiểm tra kích thước, đuôi file, Content-Type và chữ ký nhị phân (magic bytes) của file upload.</summary>
    Task<string> ValidateUploadFileAsync(IFormFile file, CancellationToken ct = default);

    /// <summary>Kiểm tra các URL ảnh đầu vào chỉ được là /uploads/products/... hợp lệ hoặc đường dẫn https://.</summary>
    void ValidateImageUrls(string? imageUrl, IEnumerable<string>? imageUrls);

    /// <summary>Kiểm tra tên file cục bộ có đúng định dạng 32 ký tự hex + đuôi ảnh hợp lệ và trả về Content-Type.</summary>
    bool TryGetContentType(string fileName, out string contentType);

    /// <summary>Kiểm tra đường dẫn có phải URL ảnh nội bộ /uploads/products/&lt;hex32&gt;.&lt;ext&gt; an toàn hay không.</summary>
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

    /// <summary>
    /// Kiểm tra an toàn 1 file ảnh upload qua 2 tầng:
    /// 1. Kiểm tra siêu dữ liệu: dung lượng (0 &lt; size &lt;= 5MB), đuôi file nằm trong bảng cho phép, Content-Type là <c>image/*</c>.
    /// 2. Kiểm tra nội dung nhị phân thật: đọc tối đa 12 byte đầu (magic bytes) để chắc chắn khớp định dạng ảnh thật
    ///    (chống trường hợp đổi đuôi file script/exe thành .jpg để qua mặt bộ lọc).
    /// </summary>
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

        // Đọc tối đa 12 byte đầu của stream để đối chiếu chữ ký nhị phân (WebP cần đủ 12 byte: RIFF....WEBP).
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

    /// <summary>
    /// Kiểm tra allowlist cho toàn bộ URL ảnh gửi lên khi tạo/sửa sản phẩm hoặc biến thể.
    /// Chỉ chấp nhận URL ảnh cục bộ đúng mẫu <c>/uploads/products/&lt;32-hex&gt;.&lt;ext&gt;</c> hoặc link ngoài <c>https://</c>;
    /// mọi đường dẫn nguy hiểm (<c>javascript:</c>, <c>http://</c>, <c>file://</c>, <c>../</c>) bị từ chối với mã lỗi 422 theo trường.
    /// </summary>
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

    /// <summary>Ánh xạ tên file ảnh an toàn sang MIME Content-Type tương ứng để phục vụ ảnh qua HTTP.</summary>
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

    /// <summary>Trả true nếu URL khớp đúng mẫu ảnh upload cục bộ an toàn.</summary>
    public bool IsSafeLocalUrl(string url) => SafeLocalUrlRegex().IsMatch(url);

    /// <summary>Kiểm tra 1 URL ảnh hợp lệ (dài <= 500 ký tự, là ảnh cục bộ an toàn hoặc URL tuyệt đối https://).</summary>
    private bool IsAllowedImageUrl(string url)
    {
        if (url.Length > 500) return false;
        if (IsSafeLocalUrl(url)) return true;
        return Uri.TryCreate(url, UriKind.Absolute, out var uri)
            && string.Equals(uri.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase);
    }

    /// <summary>Kiểm tra magic bytes đầu file JPEG (FF D8 FF).</summary>
    private static bool IsJpeg(byte[] h, int n)
        => n >= 3 && h[0] == 0xFF && h[1] == 0xD8 && h[2] == 0xFF;

    /// <summary>Kiểm tra magic bytes đầu file PNG (89 50 4E 47 0D 0A 1A 0A).</summary>
    private static bool IsPng(byte[] h, int n)
        => n >= 8 && h[0] == 0x89 && h[1] == 0x50 && h[2] == 0x4E && h[3] == 0x47
           && h[4] == 0x0D && h[5] == 0x0A && h[6] == 0x1A && h[7] == 0x0A;

    /// <summary>Kiểm tra magic bytes đầu file GIF (GIF87a hoặc GIF89a).</summary>
    private static bool IsGif(byte[] h, int n)
        => n >= 6 && h[0] == 0x47 && h[1] == 0x49 && h[2] == 0x46 && h[3] == 0x38
           && (h[4] == 0x37 || h[4] == 0x39) && h[5] == 0x61;

    /// <summary>Kiểm tra magic bytes đầu file WebP (RIFF....WEBP).</summary>
    private static bool IsWebp(byte[] h, int n)
        => n >= 12 && h[0] == 0x52 && h[1] == 0x49 && h[2] == 0x46 && h[3] == 0x46
           && h[8] == 0x57 && h[9] == 0x45 && h[10] == 0x42 && h[11] == 0x50;
}
