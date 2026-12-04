using Ecommerce.Api.Modules.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Ecommerce.Api.Modules.Inventory.Persistence;

public sealed class StockItemConfiguration : IEntityTypeConfiguration<StockItem>
{
    /// <summary>Cấu hình bảng stock_items với khóa chính kép (product_id, variant_id) và ràng buộc CHECK quantity >= 0.</summary>
    public void Configure(EntityTypeBuilder<StockItem> b)
    {
        b.ToTable("stock_items", t => t.HasCheckConstraint("ck_stock_items_quantity_non_negative", "quantity >= 0"));
        b.HasKey(x => new { x.ProductId, x.VariantId });
        b.Property(x => x.ProductId).ValueGeneratedNever();
        b.Property(x => x.VariantId).ValueGeneratedNever();
        b.HasIndex(x => x.VariantId);
    }
}
