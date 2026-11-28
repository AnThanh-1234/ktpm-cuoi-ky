using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Common.Persistence;

/// <summary>
/// DbContext dùng chung. Mỗi module khai báo entity + IEntityTypeConfiguration&lt;T&gt; trong thư mục
/// Persistence/ của mình; cấu hình được nạp tự động. Truy cập bảng của module qua <c>db.Set&lt;T&gt;()</c>
/// (Common không được phụ thuộc Modules).
/// Tên bảng, cột, khóa, chỉ mục, ràng buộc đều tự đổi sang snake_case theo quy ước PostgreSQL,
/// nên module chỉ cần đặt tên C# bình thường (PascalCase).
/// </summary>
public partial class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder b)
    {
        b.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        ApplySnakeCaseNaming(b);
    }

    private static void ApplySnakeCaseNaming(ModelBuilder b)
    {
        foreach (var entity in b.Model.GetEntityTypes())
        {
            // Bảng trước: tên mặc định của khóa/chỉ mục suy ra từ tên bảng và cột.
            if (entity.GetTableName() is { } table) entity.SetTableName(ToSnake(table));

            foreach (var p in entity.GetProperties())
                if (p.GetColumnName() is { } col) p.SetColumnName(ToSnake(col));

            foreach (var k in entity.GetKeys())
                if (k.GetName() is { } name) k.SetName(ToSnake(name));

            foreach (var fk in entity.GetForeignKeys())
                if (fk.GetConstraintName() is { } name) fk.SetConstraintName(ToSnake(name));

            foreach (var ix in entity.GetIndexes())
                if (ix.GetDatabaseName() is { } name) ix.SetDatabaseName(ToSnake(name));
        }
    }

    /// <summary>"RefreshTokenHash" → "refresh_token_hash"; "IX_users_Email" → "ix_users_email".</summary>
    public static string ToSnake(string name)
        => WordBoundary().Replace(name, "$1_$2").ToLowerInvariant();

    [GeneratedRegex("([a-z0-9])([A-Z])")]
    private static partial Regex WordBoundary();
}
