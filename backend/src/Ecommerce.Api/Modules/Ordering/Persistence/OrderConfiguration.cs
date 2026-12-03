using Ecommerce.Api.Modules.Ordering.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Ecommerce.Api.Modules.Ordering.Persistence;

public sealed class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.HasKey(o => o.Id);
        builder.Property(o => o.IdempotencyKey);
        builder.Property(o => o.Address).HasMaxLength(500).IsRequired();
        builder.Property(o => o.PaymentMethod).HasMaxLength(20).IsRequired();
        builder.Property(o => o.VoucherCode).HasMaxLength(50);
        builder.Property(o => o.PaymentUrl).HasMaxLength(1000);
        builder.Property(o => o.PaymentReference).HasMaxLength(200);
        builder.Property(o => o.TrackingId).HasMaxLength(200);
        builder.Property(o => o.Status).HasConversion<string>().HasMaxLength(20).IsRequired();
        builder.Property(o => o.Subtotal).HasPrecision(18, 2);
        builder.Property(o => o.ShippingFee).HasPrecision(18, 2);
        builder.Property(o => o.ItemsDiscount).HasPrecision(18, 2);
        builder.Property(o => o.ShippingDiscount).HasPrecision(18, 2);
        builder.Property(o => o.Total).HasPrecision(18, 2);
        builder.Property(o => o.Version).IsConcurrencyToken();
        builder.HasIndex(o => new { o.CustomerId, o.CreatedAt });
        builder.HasIndex(o => new { o.CustomerId, o.IdempotencyKey }).IsUnique();
        builder.HasMany(o => o.Items)
            .WithOne()
            .HasForeignKey(i => i.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class OrderLineConfiguration : IEntityTypeConfiguration<OrderLine>
{
    public void Configure(EntityTypeBuilder<OrderLine> builder)
    {
        builder.HasKey(i => i.Id);
        builder.Property(i => i.VariantLabel).HasMaxLength(200);
        builder.Property(i => i.ProductName).HasMaxLength(200).IsRequired();
        builder.Property(i => i.UnitPrice).HasPrecision(18, 2);
        builder.Property(i => i.Quantity).IsRequired();
        builder.HasIndex(i => new { i.SellerId, i.OrderId });
    }
}
