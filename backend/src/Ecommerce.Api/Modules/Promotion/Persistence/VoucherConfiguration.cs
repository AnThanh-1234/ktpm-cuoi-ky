using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Ecommerce.Api.Modules.Promotion.Persistence;

public sealed class VoucherConfiguration : IEntityTypeConfiguration<Voucher>
{
    public void Configure(EntityTypeBuilder<Voucher> builder)
    {
        builder.ToTable("promotion_vouchers");
        builder.HasKey(v => v.Code);
        builder.Property(v => v.Code).HasMaxLength(50);
        builder.Property(v => v.Kind).HasConversion<string>().HasMaxLength(20);
        builder.Property(v => v.Value).HasPrecision(18, 2);
        builder.Property(v => v.MinimumSubtotal).HasPrecision(18, 2);
    }
}
