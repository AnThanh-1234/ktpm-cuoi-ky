using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Cart.Services;
using Ecommerce.Api.Modules.Catalog.Entities;
using Ecommerce.Api.Modules.Catalog.Services;
using Ecommerce.Api.Modules.Inventory.Entities;
using Ecommerce.Api.Modules.Inventory.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Tests.Unit;

public sealed class CartPersistenceTests
{
    [Fact]
    public async Task Stale_write_conflicts_and_clear_removes_lines()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(connection).Options;
        var customer = Guid.NewGuid();
        var category = Category.Create("Cart persistence test", null);
        var product = Product.Create(Guid.NewGuid(), category.Id, "Product", null, 5m, null, 8);

        await using (var seed = new AppDbContext(options))
        {
            await seed.Database.EnsureCreatedAsync();
            seed.AddRange(category, product, StockItem.Create(product.Id, 8));
            await seed.SaveChangesAsync();
            await Service(seed).AddItemAsync(customer, new AddCartItemRequest(product.Id, 1));
        }

        await using var first = new AppDbContext(options);
        await using var second = new AppDbContext(options);
        var stale = Service(second);
        await stale.GetCartAsync(customer);
        await Service(first).UpdateItemAsync(customer, product.Id, new UpdateCartItemRequest(2));
        var conflict = await Assert.ThrowsAsync<ApiException>(
            () => stale.UpdateItemAsync(customer, product.Id, new UpdateCartItemRequest(3)));
        Assert.Equal(409, conflict.StatusCode);

        await using var read = new AppDbContext(options);
        var cart = Service(read);
        Assert.Equal(2, (await cart.GetCartAsync(customer)).TotalQuantity);
        await cart.ClearAsync(customer);
        await using var afterClear = new AppDbContext(options);
        Assert.Empty((await Service(afterClear).GetCartAsync(customer)).Items);
    }

    private static CartService Service(AppDbContext db)
    {
        var stock = new StockService(db);
        var imageValidator = new ProductImageValidator();
        var variantValidator = new ProductVariantValidator(imageValidator);
        return new CartService(
            db,
            new CatalogService(db, stock, variantValidator, imageValidator, new NoopImageStorage(), new NoopSellerProfileReader()),
            stock);
    }

    private sealed class NoopSellerProfileReader : Ecommerce.Api.Modules.Identity.Contracts.ISellerProfileReader
    {
        public Task<Ecommerce.Api.Modules.Identity.Contracts.SellerShopDto?> GetShopAsync(Guid sellerId, CancellationToken ct = default)
            => Task.FromResult<Ecommerce.Api.Modules.Identity.Contracts.SellerShopDto?>(null);
    }

    private sealed class NoopImageStorage : IProductImageStorage
    {
        public Task<IReadOnlyList<string>> SaveAsync(IReadOnlyList<Microsoft.AspNetCore.Http.IFormFile> files, CancellationToken ct = default)
            => Task.FromResult<IReadOnlyList<string>>([]);
        public Task DeleteLocalImagesAsync(IEnumerable<string> urls, CancellationToken ct = default)
            => Task.CompletedTask;
        public bool TryOpenRead(string fileName, out Stream? stream, out string contentType)
        {
            stream = null;
            contentType = "application/octet-stream";
            return false;
        }
    }
}
