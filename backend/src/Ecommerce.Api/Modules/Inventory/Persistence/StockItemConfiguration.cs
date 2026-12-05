using Ecommerce.Api.Modules.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Ecommerce.Api.Modules.Inventory.Persistence;

public sealed class StockItemConfiguration : IEntityTypeConfiguration<StockItem>
{
    public void Configure(EntityTypeBuilder<StockItem> b)
    {
        b.ToTable("stock_items", t => t.HasCheckConstraint("ck_stock_items_quantity_non_negative", "quantity >= 0"));
        b.HasKey(x => new { x.ProductId, x.VariantId });
        b.Property(x => x.ProductId).ValueGeneratedNever();
        b.Property(x => x.VariantId).ValueGeneratedNever();
        b.HasIndex(x => x.VariantId);
    }
}
