using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;

namespace Ecommerce.Api.Modules.Catalog.Services;

/// <summary>
/// Abstraction (DIP/ISP/OCP) thuần lưu trữ tệp ảnh sản phẩm (lưu, đọc, dọn file mồ côi).
/// Luật kiểm tra định dạng/magic bytes/URL nằm ở <see cref="IProductImageValidator"/> để tránh trùng lặp khi mở rộng sang S3/GCS.
/// </summary>
public interface IProductImageStorage
{
    Task<IReadOnlyList<string>> SaveAsync(IReadOnlyList<IFormFile> files, CancellationToken ct = default);
    Task DeleteLocalImagesAsync(IEnumerable<string> urls, CancellationToken ct = default);
    bool TryOpenRead(string fileName, out Stream? stream, out string contentType);
}

public sealed class LocalProductImageStorage(
    IWebHostEnvironment env,
    IConfiguration config,
    IProductImageValidator validator,
    ILogger<LocalProductImageStorage> logger) : IProductImageStorage
{
    public const int MaxImagesPerRequest = 10;

    private string ResolveProductsFolder()
    {
        var configuredRoot = config["Uploads:Root"];
        var uploadsRoot = !string.IsNullOrWhiteSpace(configuredRoot)
            ? configuredRoot.Trim()
            : Path.Combine(env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"), "uploads");
        return Path.Combine(uploadsRoot, "products");
    }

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

    public Task DeleteLocalImagesAsync(IEnumerable<string> urls, CancellationToken ct = default)
    {
        var fullFolder = Path.GetFullPath(ResolveProductsFolder());

        foreach (var raw in urls.Distinct(StringComparer.OrdinalIgnoreCase))
        {
            var trimmed = raw?.Trim();
            if (string.IsNullOrEmpty(trimmed) || !validator.IsSafeLocalUrl(trimmed))
                continue;

            var fileName = trimmed[ProductImageValidator.PublicPrefix.Length..];
            var candidate = Path.GetFullPath(Path.Combine(fullFolder, fileName));
            if (!candidate.StartsWith(fullFolder + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                continue;

            TryDeleteFile(candidate);
        }

        return Task.CompletedTask;
    }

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
