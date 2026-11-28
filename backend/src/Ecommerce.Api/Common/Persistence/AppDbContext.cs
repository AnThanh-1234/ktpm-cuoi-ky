using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Common.Persistence;

/// <summary>
/// DbContext dùng chung. Mỗi module khai báo entity + IEntityTypeConfiguration&lt;T&gt; trong thư mục
/// Persistence/ của mình; cấu hình được nạp tự động. Thêm DbSet của module vào đây khi có entity.
/// </summary>
public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder b)
        => b.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
}
