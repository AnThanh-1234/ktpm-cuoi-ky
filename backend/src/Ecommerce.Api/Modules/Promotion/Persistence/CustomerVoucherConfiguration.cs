using Ecommerce.Api.Modules.Promotion.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Ecommerce.Api.Modules.Promotion.Persistence;

public sealed class CustomerVoucherConfiguration : IEntityTypeConfiguration<CustomerVoucher>
{
    public void Configure(EntityTypeBuilder<CustomerVoucher> builder)
    {
        builder.ToTable("promotion_customer_vouchers");
        builder.HasKey(v => new { v.CustomerId, v.VoucherCode });
        builder.Property(v => v.VoucherCode).HasMaxLength(50);
        builder.HasOne<Voucher>().WithMany().HasForeignKey(v => v.VoucherCode)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
