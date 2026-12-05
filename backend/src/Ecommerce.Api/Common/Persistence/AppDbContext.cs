using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Common.Persistence;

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

    public static string ToSnake(string name)
        => WordBoundary().Replace(name, "$1_$2").ToLowerInvariant();

    [GeneratedRegex("([a-z0-9])([A-Z])")]
    private static partial Regex WordBoundary();
}
