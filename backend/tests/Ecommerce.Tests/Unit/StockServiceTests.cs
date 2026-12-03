using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Inventory.Entities;
using Ecommerce.Api.Modules.Inventory.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Tests.Unit;

/// <summary>
/// Trừ kho thật bằng câu UPDATE có điều kiện (nhánh quan hệ) chạy trên SQLite (file tạm, nhiều kết nối song song),
/// vì EF InMemory không hỗ trợ ExecuteUpdate.
/// </summary>
public sealed class StockServiceTests : IDisposable
{
    private readonly string _file = Path.Combine(Path.GetTempPath(), $"stock-{Guid.NewGuid():N}.db");

    public StockServiceTests()
    {
        using var db = NewDb();
        db.Database.EnsureCreated();
    }

    public void Dispose()
    {
        SqliteConnection.ClearAllPools();
        foreach (var f in new[] { _file, _file + "-wal", _file + "-shm", _file + "-journal" })
            if (File.Exists(f)) File.Delete(f);
    }

    private AppDbContext NewDb() => new(new DbContextOptionsBuilder<AppDbContext>()
        .UseSqlite($"Data Source={_file};Pooling=False;Default Timeout=60").Options);

    private async Task<Guid> Seed(int quantity)
    {
        var id = Guid.NewGuid();
        await using var db = NewDb();
        db.Set<StockItem>().Add(StockItem.Create(id, quantity));
        await db.SaveChangesAsync();
        return id;
    }

    private async Task<int> Quantity(Guid id)
    {
        await using var db = NewDb();
        return (await new StockService(db).GetStockAsync([id]))[id];
    }

    private async Task<bool> Reserve(params StockLine[] lines)
    {
        await using var db = NewDb();
        return await new StockService(db).TryReserveAsync(lines);
    }

    [Fact]
    public async Task Reserve_deducts_stock_when_enough()
    {
        var id = await Seed(10);
        Assert.True(await Reserve(new StockLine(id, 4)));
        Assert.Equal(6, await Quantity(id));
        Assert.True(await Reserve(new StockLine(id, 6)));   // đúng bằng tồn: được, về 0
        Assert.Equal(0, await Quantity(id));
    }

    [Fact]
    public async Task Reserve_fails_without_deducting_when_not_enough()
    {
        var id = await Seed(3);
        Assert.False(await Reserve(new StockLine(id, 4)));
        Assert.Equal(3, await Quantity(id));
        Assert.False(await Reserve(new StockLine(Guid.NewGuid(), 1)));   // sản phẩm không có dòng tồn kho
    }

    [Fact]
    public async Task One_short_line_rolls_back_the_whole_order()
    {
        var plenty = await Seed(10);
        var scarce = await Seed(1);
        Assert.False(await Reserve(new StockLine(plenty, 5), new StockLine(scarce, 2)));
        Assert.Equal(10, await Quantity(plenty));   // dòng đã trừ được hoàn tác
        Assert.Equal(1, await Quantity(scarce));
    }

    [Fact]
    public async Task Short_reservation_in_caller_transaction_leaves_other_reservations_intact()
    {
        var plenty = await Seed(10);
        var scarce = await Seed(1);
        await using var db = NewDb();
        await using var transaction = await db.Database.BeginTransactionAsync();
        var stock = new StockService(db);
        Assert.True(await stock.TryReserveAsync([new(plenty, 2)]));
        Assert.False(await stock.TryReserveAsync([new(plenty, 5), new(scarce, 2)]));
        await transaction.CommitAsync();
        Assert.Equal(8, await Quantity(plenty));
        Assert.Equal(1, await Quantity(scarce));
    }

    [Fact]
    public async Task Duplicate_lines_for_one_product_are_merged()
    {
        var id = await Seed(5);
        Assert.False(await Reserve(new StockLine(id, 3), new StockLine(id, 3)));   // 6 > 5
        Assert.Equal(5, await Quantity(id));
        Assert.True(await Reserve(new StockLine(id, 2), new StockLine(id, 3)));
        Assert.Equal(0, await Quantity(id));
    }

    [Fact]
    public async Task Release_restores_stock()
    {
        var id = await Seed(5);
        Assert.True(await Reserve(new StockLine(id, 5)));
        await using (var db = NewDb()) await new StockService(db).ReleaseAsync([new StockLine(id, 5)]);
        Assert.Equal(5, await Quantity(id));
    }

    [Fact]
    public async Task Concurrent_buyers_can_never_oversell()
    {
        const int stock = 10, buyers = 30;
        var id = await Seed(stock);

        var results = await Task.WhenAll(Enumerable.Range(0, buyers)
            .Select(_ => Task.Run(() => Reserve(new StockLine(id, 1)))));

        Assert.Equal(stock, results.Count(x => x));
        Assert.Equal(buyers - stock, results.Count(x => !x));
        Assert.Equal(0, await Quantity(id));   // không bao giờ âm
    }

    [Fact]
    public async Task Non_positive_quantity_is_rejected()
    {
        var id = await Seed(5);
        await Assert.ThrowsAnyAsync<Exception>(() => Reserve(new StockLine(id, 0)));
        await Assert.ThrowsAnyAsync<Exception>(() => Reserve(new StockLine(id, -2)));
        Assert.Equal(5, await Quantity(id));
    }

    [Fact]
    public async Task Database_forbids_negative_stock()
    {
        var id = await Seed(1);
        await using var db = NewDb();
        await Assert.ThrowsAnyAsync<Exception>(() =>
            db.Database.ExecuteSqlRawAsync($"UPDATE stock_items SET quantity = -1 WHERE product_id = '{id.ToString().ToUpperInvariant()}'"));
    }

    [Fact]
    public async Task Variant_stock_is_isolated_and_concurrent_buyers_cannot_oversell_a_variant()
    {
        var productId = Guid.NewGuid();
        var v1 = Guid.NewGuid();
        var v2 = Guid.NewGuid();
        await using (var db = NewDb())
        {
            db.Set<StockItem>().AddRange(
                StockItem.Create(productId, 5, v1),
                StockItem.Create(productId, 10, v2));
            await db.SaveChangesAsync();
        }

        const int buyers = 20;
        var results = await Task.WhenAll(Enumerable.Range(0, buyers)
            .Select(_ => Task.Run(() => Reserve(new StockLine(productId, 1, v1)))));

        Assert.Equal(5, results.Count(x => x));
        Assert.Equal(buyers - 5, results.Count(x => !x));

        await using (var db = NewDb())
        {
            var reader = new StockService(db);
            var stocks = await reader.GetVariantStockAsync([v1, v2]);
            Assert.Equal(0, stocks[v1]);
            Assert.Equal(10, stocks[v2]); // biến thể còn lại không bị ảnh hưởng

            await reader.ReleaseAsync([new StockLine(productId, 2, v1)]);
            var afterRelease = await reader.GetVariantStockAsync([v1, v2]);
            Assert.Equal(2, afterRelease[v1]);
            Assert.Equal(10, afterRelease[v2]);
        }
    }

    [Fact]
    public async Task Set_stock_batch_updates_existing_and_inserts_missing_in_one_transaction()
    {
        var productId = Guid.NewGuid();
        var v1 = Guid.NewGuid();
        var v2 = Guid.NewGuid();
        var v3 = Guid.NewGuid();

        await using (var db = NewDb())
        {
            db.Set<StockItem>().Add(StockItem.Create(productId, 3, v1));
            await db.SaveChangesAsync();
        }

        await using (var db = NewDb())
        {
            var service = new StockService(db);
            await service.SetStockBatchAsync(productId, [(v1, 15), (v2, 9), (v3, 0), (v2, 11)]);
        }

        await using (var db = NewDb())
        {
            var stocks = await new StockService(db).GetVariantStockAsync([v1, v2, v3]);
            Assert.Equal(15, stocks[v1]);
            Assert.Equal(11, stocks[v2]); // trùng trong payload lấy giá trị sau cùng
            Assert.Equal(0, stocks[v3]);
        }
    }
}

public sealed class DevDataSeederTests : IDisposable
{
    private readonly string _file = Path.Combine(Path.GetTempPath(), $"seed-{Guid.NewGuid():N}.db");

    public void Dispose()
    {
        SqliteConnection.ClearAllPools();
        if (File.Exists(_file)) File.Delete(_file);
    }

    [Fact]
    public async Task Seeds_sample_catalog_with_stock_and_is_idempotent()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlite($"Data Source={_file};Pooling=False").Options;
        await using var db = new AppDbContext(options);
        await db.Database.EnsureCreatedAsync();

        await Ecommerce.Api.Integration.DevDataSeeder.SeedAsync(db);
        await Ecommerce.Api.Integration.DevDataSeeder.SeedAsync(db);   // lần hai không nhân đôi

        Assert.Equal(4, await db.Set<Ecommerce.Api.Modules.Catalog.Entities.Category>().CountAsync());
        Assert.Equal(10, await db.Set<Ecommerce.Api.Modules.Catalog.Entities.Product>().CountAsync());
        Assert.Equal(10, await db.Set<StockItem>().CountAsync(s => s.Quantity > 0));
        Assert.Equal(1, await db.Set<Ecommerce.Api.Modules.Identity.Entities.User>()
            .CountAsync(u => u.Email == Ecommerce.Api.Integration.DevDataSeeder.SellerEmail));
    }
}
