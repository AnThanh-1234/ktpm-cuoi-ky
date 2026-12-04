using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;

namespace Ecommerce.Api.Modules.Catalog.Services;

/// <summary>
/// Abstraction (DIP/ISP/OCP) thuần lưu trữ tệp ảnh sản phẩm (lưu, đọc, dọn file mồ côi).
/// Luật kiểm tra định dạng/magic bytes/URL nằm ở <see cref="IProductImageValidator"/> để tránh trùng lặp khi mở rộng sang S3/GCS.
/// </summary>
public interface IProductImageStorage
{
    /// <summary>Kiểm tra hợp lệ và lưu hàng loạt file ảnh upload, trả về danh sách đường dẫn công khai.</summary>
    Task<IReadOnlyList<string>> SaveAsync(IReadOnlyList<IFormFile> files, CancellationToken ct = default);

    /// <summary>Xóa các file ảnh cục bộ không còn được tham chiếu (ảnh mồ côi) khỏi ổ đĩa.</summary>
    Task DeleteLocalImagesAsync(IEnumerable<string> urls, CancellationToken ct = default);

    /// <summary>Mở luồng đọc 1 file ảnh đã lưu theo tên file an toàn và trả kèm Content-Type tương ứng.</summary>
    bool TryOpenRead(string fileName, out Stream? stream, out string contentType);
}

public sealed class LocalProductImageStorage(
    IWebHostEnvironment env,
    IConfiguration config,
    IProductImageValidator validator,
    ILogger<LocalProductImageStorage> logger) : IProductImageStorage
{
    public const int MaxImagesPerRequest = 10;

    /// <summary>Xác định đường dẫn thư mục lưu ảnh từ cấu hình Uploads:Root (mặc định wwwroot/uploads/products).</summary>
    private string ResolveProductsFolder()
    {
        var configuredRoot = config["Uploads:Root"];
        var uploadsRoot = !string.IsNullOrWhiteSpace(configuredRoot)
            ? configuredRoot.Trim()
            : Path.Combine(env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"), "uploads");
        return Path.Combine(uploadsRoot, "products");
    }

    /// <summary>Validate toàn bộ file trước rồi mới ghi xuống đĩa bằng tên Guid ngẫu nhiên (lỗi giữa chừng sẽ tự dọn file vừa tạo).</summary>
    public async Task<IReadOnlyList<string>> SaveAsync(IReadOnlyList<IFormFile> files, CancellationToken ct = default)
    {
        if (files is null || files.Count == 0 || files.Count > MaxImagesPerRequest)
            throw ApiException.BadRequest(MessageCodes.BadBody);

        // Kiểm tra toàn bộ file trước khi ghi xuống đĩa (atomic validation).
        var validated = new List<(IFormFile File, string Ext)>(files.Count);
        foreach (var file in files)
        {
            var ext = await validator.ValidateUploadFileAsync(file, ct);
            validated.Add((file, ext));
        }

        // Tạo thư mục lười (lazy) đúng lúc có upload thay vì lúc khởi động Program.cs.
        var folder = ResolveProductsFolder();
        Directory.CreateDirectory(folder);

        var urls = new List<string>(validated.Count);
        var createdFiles = new List<string>(validated.Count);
        try
        {
            foreach (var (file, ext) in validated)
            {
                var fileName = $"{Guid.NewGuid():N}{ext}";
                var fullPath = Path.Combine(folder, fileName);
                await using (var target = File.Create(fullPath))
                {
                    await file.CopyToAsync(target, ct);
                }
                createdFiles.Add(fullPath);
                urls.Add($"{ProductImageValidator.PublicPrefix}{fileName}");
            }
        }
        catch
        {
            foreach (var path in createdFiles)
                TryDeleteFile(path);
            throw;
        }

        return urls;
    }

    /// <summary>
    /// Xóa an toàn các file ảnh cục bộ mồ côi khỏi ổ đĩa (thường gọi sau khi sửa hoặc xóa sản phẩm).
    /// Chống tấn công Path Traversal bằng 2 lớp bảo vệ:
    /// 1. Chỉ xử lý các URL khớp đúng mẫu nội bộ <c>/uploads/products/&lt;32-hex&gt;.&lt;ext&gt;</c> (link https:// ngoài được bỏ qua).
    /// 2. Chuẩn hóa đường dẫn vật lý bằng <see cref="Path.GetFullPath"/> và xác nhận file nằm chặt bên trong thư mục ảnh.
    /// </summary>
    public Task DeleteLocalImagesAsync(IEnumerable<string> urls, CancellationToken ct = default)
    {
        var fullFolder = Path.GetFullPath(ResolveProductsFolder());

        foreach (var raw in urls.Distinct(StringComparer.OrdinalIgnoreCase))
        {
            var trimmed = raw?.Trim();
            // Lớp 1: bỏ qua URL rỗng, link https:// bên ngoài hoặc URL không khớp regex an toàn.
            if (string.IsNullOrEmpty(trimmed) || !validator.IsSafeLocalUrl(trimmed))
                continue;

            // Lớp 2: ghép đường dẫn tuyệt đối và chặn mọi nỗ lực thoát ra ngoài thư mục fullFolder (../).
            var fileName = trimmed[ProductImageValidator.PublicPrefix.Length..];
            var candidate = Path.GetFullPath(Path.Combine(fullFolder, fileName));
            if (!candidate.StartsWith(fullFolder + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                continue;

            TryDeleteFile(candidate);
        }

        return Task.CompletedTask;
    }

    /// <summary>
    /// Kiểm tra tên file hợp lệ (32 ký tự hex + đuôi ảnh), chặn path traversal rồi mở FileStream chỉ đọc
    /// kèm Content-Type tương ứng để <c>ProductUploadsController</c> trả file ảnh ra HTTP response.
    /// </summary>
    public bool TryOpenRead(string fileName, out Stream? stream, out string contentType)
    {
        stream = null;
        if (!validator.TryGetContentType(fileName, out contentType))
            return false;

        var fullFolder = Path.GetFullPath(ResolveProductsFolder());
        var candidate = Path.GetFullPath(Path.Combine(fullFolder, fileName));
        if (!candidate.StartsWith(fullFolder + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase)
            || !File.Exists(candidate))
        {
            return false;
        }

        stream = File.OpenRead(candidate);
        return true;
    }

    /// <summary>Xóa 1 file trên đĩa và ghi log cảnh báo nếu gặp lỗi I/O (không làm hỏng luồng chính).</summary>
    private void TryDeleteFile(string fullPath)
    {
        try
        {
            if (File.Exists(fullPath)) File.Delete(fullPath);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not delete orphaned product image file {FilePath}.", fullPath);
        }
    }
}
