using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Modules.Catalog.Contracts;

namespace Ecommerce.Api.Modules.Catalog.Services;

public sealed record NormalizedVariant(
    Guid? Id,
    string? Sku,
    decimal Price,
    int InitialStock,
    string? ImageUrl,
    Dictionary<string, string> Attributes);

/// <summary>Tách riêng logic kiểm tra hợp lệ biến thể sản phẩm khỏi CatalogService (SRP/DIP).</summary>
public interface IProductVariantValidator
{
    /// <summary>Kiểm tra và chuẩn hóa danh sách biến thể (tối đa 2 nhóm tùy chọn, 10 giá trị/nhóm, không trùng tổ hợp, giá/tồn/ảnh hợp lệ).</summary>
    IReadOnlyList<NormalizedVariant> Validate(IReadOnlyList<ProductVariantRequest>? raw, decimal basePrice);
}

public sealed class ProductVariantValidator(IProductImageValidator imageValidator) : IProductVariantValidator
{
    public const int MaxVariants = 100;
    public const int MaxOptionGroups = 2;
    public const int MaxValuesPerGroup = 10;

    /// <summary>
    /// Kiểm tra và chuẩn hóa toàn bộ danh sách biến thể SKU gửi từ client:
    /// - Giới hạn tối đa 100 biến thể, tối đa 2 nhóm tùy chọn (vd: Size, Màu), mỗi nhóm tối đa 10 giá trị.
    /// - Bỏ trống giá của biến thể sẽ tự động kế thừa giá gốc của sản phẩm (<paramref name="basePrice"/>).
    /// - Kiểm tra ảnh riêng của biến thể (nếu có) qua <see cref="IProductImageValidator"/>.
    /// - Chuẩn hóa chữ ký tổ hợp thuộc tính (không phân biệt thứ tự key và hoa thường) để chặn hai biến thể trùng tổ hợp.
    /// </summary>
    public IReadOnlyList<NormalizedVariant> Validate(IReadOnlyList<ProductVariantRequest>? raw, decimal basePrice)
    {
        if (raw is null || raw.Count == 0) return [];
        if (raw.Count > MaxVariants)
            throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "variants", "1", MaxVariants.ToString());

        var result = new List<NormalizedVariant>(raw.Count);
        // Lưu chữ ký tổ hợp thuộc tính đã gặp (vd: "màu=đen|size=m") để phát hiện trùng tổ hợp.
        var seenKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        // Gom các giá trị phân biệt của từng nhóm tùy chọn trên toàn bộ sản phẩm để kiểm tra giới hạn 2 nhóm x 10 giá trị.
        var optionValuesByGroup = new Dictionary<string, HashSet<string>>(StringComparer.OrdinalIgnoreCase);

        foreach (var v in raw)
        {
            var price = v.Price ?? basePrice;
            if (price < 0.01m || price > 1_000_000_000m)
                throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "price", "0.01", "1000000000");
            if (v.Stock < 0 || v.Stock > 100_000)
                throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "stock", "0", "100000");

            var sku = string.IsNullOrWhiteSpace(v.Sku) ? null : v.Sku.Trim();
            if (sku is not null && sku.Length > 64)
                throw ApiException.FieldError("variants", MessageCodes.MaxLength, "variants", "64");

            var imageUrl = string.IsNullOrWhiteSpace(v.ImageUrl) ? null : v.ImageUrl.Trim();
            if (imageUrl is not null)
                imageValidator.ValidateImageUrls(imageUrl, null);

            var attrs = new Dictionary<string, string>(StringComparer.Ordinal);
            if (v.Attributes is not null)
            {
                foreach (var (k, val) in v.Attributes)
                {
                    var key = k?.Trim() ?? "";
                    var value = val?.Trim() ?? "";
                    if (string.IsNullOrEmpty(key) || string.IsNullOrEmpty(value) || key.Length > 50 || value.Length > 100)
                        throw ApiException.FieldError("variants", MessageCodes.EnterCorrect, "variants");
                    attrs[key] = value;

                    if (!optionValuesByGroup.TryGetValue(key, out var values))
                    {
                        values = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                        optionValuesByGroup[key] = values;
                    }
                    values.Add(value);
                }
            }

            if (attrs.Count is < 1 or > MaxOptionGroups)
                throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "variants", "1", MaxOptionGroups.ToString());

            var signature = string.Join("|", attrs
                .OrderBy(kv => kv.Key, StringComparer.OrdinalIgnoreCase)
                .Select(kv => $"{kv.Key.ToLowerInvariant()}={kv.Value.ToLowerInvariant()}"));
            if (!seenKeys.Add(signature))
                throw ApiException.FieldError("variants", MessageCodes.AlreadyExists, "variants");

            result.Add(new NormalizedVariant(v.Id, sku, price, v.Stock, imageUrl, attrs));
        }

        // Tối đa 2 nhóm tùy chọn (vd: Size, Màu), mỗi nhóm tối đa 10 giá trị.
        if (optionValuesByGroup.Count > MaxOptionGroups)
            throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "variants", "1", MaxOptionGroups.ToString());
        if (optionValuesByGroup.Values.Any(set => set.Count > MaxValuesPerGroup))
            throw ApiException.FieldError("variants", MessageCodes.OutOfRange, "variants", "1", MaxValuesPerGroup.ToString());

        return result;
    }
}
