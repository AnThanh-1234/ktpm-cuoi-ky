using Ecommerce.Api.Modules.Review.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Ecommerce.Api.Modules.Review.Persistence;

public sealed class ReviewConfiguration : IEntityTypeConfiguration<Entities.Review>
{
    public void Configure(EntityTypeBuilder<Entities.Review> builder)
    {
        builder.ToTable("reviews");
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Id).ValueGeneratedNever();
        builder.Property(r => r.Comment).HasMaxLength(1000);
        // Mỗi khách chỉ một đánh giá cho mỗi sản phẩm (chặn trùng kể cả khi hai request chạy song song).
        builder.HasIndex(r => new { r.ProductId, r.CustomerId }).IsUnique();
        builder.HasIndex(r => new { r.ProductId, r.CreatedAt });
    }
}
