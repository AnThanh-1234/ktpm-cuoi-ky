using System.Text.RegularExpressions;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Identity.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;

namespace Ecommerce.Tests.Architecture;

/// <summary>
/// Mọi bảng/cột/khóa/chỉ mục của MỌI module phải là snake_case trong PostgreSQL
/// (AppDbContext tự đổi tên; test này bắt trường hợp ai đó đặt tên cột bằng tay sai quy ước).
/// Không cần kết nối DB: chỉ dựng model với provider Npgsql.
/// </summary>
public partial class DatabaseNamingTests
{
    [GeneratedRegex("^[a-z][a-z0-9_]*$")]
    private static partial Regex SnakeCase();

    private static IModel BuildModel()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql("Host=localhost;Database=model_only;Username=x;Password=x")
            .Options;
        using var db = new AppDbContext(options);
        return db.GetService<IDesignTimeModel>().Model;
    }

    [Fact]
    public void Every_table_column_key_and_index_is_snake_case()
    {
        var model = BuildModel();
        var bad = new List<string>();
        void Check(string kind, string? name)
        {
            if (name is null || !SnakeCase().IsMatch(name)) bad.Add($"{kind}: {name}");
        }

        foreach (var e in model.GetEntityTypes())
        {
            var table = e.GetTableName();
            Check("table", table);
            var store = StoreObjectIdentifier.Table(table!, e.GetSchema());

            foreach (var p in e.GetProperties()) Check($"{table}.column", p.GetColumnName(store));
            foreach (var k in e.GetKeys()) Check($"{table}.key", k.GetName());
            foreach (var fk in e.GetForeignKeys()) Check($"{table}.fk", fk.GetConstraintName());
            foreach (var ix in e.GetIndexes()) Check($"{table}.index", ix.GetDatabaseName());
        }

        Assert.True(bad.Count == 0, "Tên không phải snake_case: " + string.Join("; ", bad));
    }

    [Fact]
    public void Identity_users_table_uses_the_expected_names()
    {
        var e = BuildModel().FindEntityType(typeof(User))!;
        var store = StoreObjectIdentifier.Table(e.GetTableName()!, e.GetSchema());

        Assert.Equal("users", e.GetTableName());
        Assert.Equal("refresh_token_hash", e.FindProperty(nameof(User.RefreshTokenHash))!.GetColumnName(store));
        Assert.Equal("is_locked", e.FindProperty(nameof(User.IsLocked))!.GetColumnName(store));
        Assert.Contains(e.GetIndexes(), i => i.GetDatabaseName() == "ix_users_email" && i.IsUnique);
    }

    [Theory]
    [InlineData("Id", "id")]
    [InlineData("IsLocked", "is_locked")]
    [InlineData("RefreshTokenExpiresAt", "refresh_token_expires_at")]
    [InlineData("IX_users_Email", "ix_users_email")]
    [InlineData("PK_users", "pk_users")]
    [InlineData("already_snake", "already_snake")]
    public void ToSnake_converts_names(string input, string expected)
        => Assert.Equal(expected, AppDbContext.ToSnake(input));
}
