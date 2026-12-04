using System.Text.Json;
using Ecommerce.Api.Modules.Catalog.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Ecommerce.Api.Modules.Catalog.Persistence;

/// <summary>Cấu hình EF Core cho bảng <c>categories</c> (cây danh mục tự tham chiếu).</summary>
public sealed class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    /// <summary>
    /// Ánh xạ bảng <c>categories</c>: khóa chính Id, chỉ mục trên ParentId để dựng cây nhanh,
    /// và khóa ngoại tự tham chiếu dùng <see cref="DeleteBehavior.Restrict"/> để DB cũng chặn xóa danh mục còn con.
    /// </summary>
    public void Configure(EntityTypeBuilder<Category> b)
    {
        b.ToTable("categories");
        b.HasKey(x => x.Id);
        b.Property(x => x.Name).HasMaxLength(100).IsRequired();
        b.HasIndex(x => x.ParentId);
        b.HasOne<Category>().WithMany().HasForeignKey(x => x.ParentId).OnDelete(DeleteBehavior.Restrict);
    }
}

/// <summary>Cấu hình EF Core cho bảng <c>products</c> (sản phẩm, album ảnh JSON, chỉ mục lọc theo shop/danh mục).</summary>
public sealed class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    /// <summary>
    /// Ánh xạ bảng <c>products</c>: tuần tự hóa <c>ImageUrls</c> thành JSON kèm <see cref="ValueComparer{T}"/>
    /// để EF Core phát hiện đúng khi danh sách ảnh thay đổi, đánh chỉ mục SellerId/CategoryId và chặn xóa danh mục đang có sản phẩm.
    /// </summary>
    public void Configure(EntityTypeBuilder<Product> b)
    {
        b.ToTable("products");
        b.HasKey(x => x.Id);
        b.Property(x => x.Name).HasMaxLength(200).IsRequired();
        b.Property(x => x.Description).HasMaxLength(2000);
        b.Property(x => x.ImageUrl).HasMaxLength(500);
        // Chuyển List<string> <-> chuỗi JSON; gắn ValueComparer để ChangeTracker so sánh từng phần tử thay vì so chiếu tham chiếu.
        b.Property(x => x.ImageUrls)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                v => string.IsNullOrWhiteSpace(v)
                    ? new List<string>()
                    : JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null) ?? new List<string>())
            .Metadata.SetValueComparer(new ValueComparer<List<string>>(
                (a, b) => a != null && b != null && a.SequenceEqual(b),
                v => v.Aggregate(0, (h, s) => HashCode.Combine(h, s.GetHashCode())),
                v => v.ToList()));
        b.Property(x => x.Price).HasPrecision(18, 2);
        b.HasIndex(x => x.SellerId);
        b.HasIndex(x => x.CategoryId);
        b.HasOne<Category>().WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
    }
}

/// <summary>Cấu hình EF Core cho bảng <c>product_variants</c> (biến thể SKU và thuộc tính JSON).</summary>
public sealed class ProductVariantConfiguration : IEntityTypeConfiguration<ProductVariant>
{
    /// <summary>
    /// Ánh xạ bảng <c>product_variants</c>: lưu <c>Attributes</c> (vd: {"Size":"M","Màu":"Đen"}) dưới dạng JSON
    /// kèm ValueComparer so sánh từng cặp khóa-giá trị; xóa sản phẩm cha sẽ tự động xóa cascade các biến thể con.
    /// </summary>
    public void Configure(EntityTypeBuilder<ProductVariant> b)
    {
        b.ToTable("product_variants");
        b.HasKey(x => x.Id);
        b.Property(x => x.Sku).HasMaxLength(64);
        b.Property(x => x.Price).HasPrecision(18, 2);
        b.Property(x => x.ImageUrl).HasMaxLength(500);
        b.Property(x => x.SortOrder).IsRequired();
        // Chuyển Dictionary<string, string> <-> JSON kèm ValueComparer để EF nhận biết mọi thay đổi key/value.
        b.Property(x => x.Attributes)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                v => string.IsNullOrWhiteSpace(v)
                    ? new Dictionary<string, string>()
                    : JsonSerializer.Deserialize<Dictionary<string, string>>(v, (JsonSerializerOptions?)null)
                        ?? new Dictionary<string, string>())
            .Metadata.SetValueComparer(new ValueComparer<Dictionary<string, string>>(
                (a, b) => a != null && b != null && a.Count == b.Count
                    && a.All(kv => b.ContainsKey(kv.Key) && b[kv.Key] == kv.Value),
                v => v.OrderBy(kv => kv.Key, StringComparer.Ordinal)
                    .Aggregate(0, (h, kv) => HashCode.Combine(h, kv.Key.GetHashCode(), kv.Value.GetHashCode())),
                v => new Dictionary<string, string>(v)));
        b.HasIndex(x => x.ProductId);
        b.HasOne<Product>().WithMany().HasForeignKey(x => x.ProductId).OnDelete(DeleteBehavior.Cascade);
    }
}
