using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using CustomerCart = Ecommerce.Api.Modules.Cart.Entities.Cart;

namespace Ecommerce.Api.Modules.Cart.Services;

public sealed class CartService(AppDbContext db, ICatalogService catalog, IStockReader stock)
    : ICartService, ICartItemService
{
    public async Task<CartDto> GetCartAsync(Guid customerId, CancellationToken ct = default)
        => await DescribeAsync(customerId, await LoadAsync(customerId, ct), ct);

    public async Task<CartDto> AddItemAsync(Guid customerId, AddCartItemRequest request, CancellationToken ct = default)
    {
        ValidateQuantity(request.Quantity);
        var cart = await LoadAsync(customerId, ct);
        var quantity = request.Quantity + (cart?.Items.SingleOrDefault(i => i.ProductId == request.ProductId)?.Quantity ?? 0);
        ValidateQuantity(quantity);
        await RequireAvailableAsync(request.ProductId, quantity, ct);
        if (cart is null)
        {
            cart = new CustomerCart(customerId);
            db.Add(cart);
        }

        cart.Put(request.ProductId, quantity);
        return await SaveAndDescribeAsync(cart, ct);
    }

    public async Task<CartDto> UpdateItemAsync(Guid customerId, Guid productId, UpdateCartItemRequest request,
        CancellationToken ct = default)
    {
        ValidateQuantity(request.Quantity);
        var cart = await LoadAsync(customerId, ct);
        if (cart is null || cart.Items.All(i => i.ProductId != productId))
            throw ApiException.NotFound("product");

        await RequireAvailableAsync(productId, request.Quantity, ct);
        cart.Put(productId, request.Quantity);
        return await SaveAndDescribeAsync(cart, ct);
    }

    public async Task<CartDto> RemoveItemAsync(Guid customerId, Guid productId, CancellationToken ct = default)
    {
        var cart = await LoadAsync(customerId, ct);
        if (cart is not null && cart.Remove(productId)) return await SaveAndDescribeAsync(cart, ct);
        return await DescribeAsync(customerId, cart, ct);
    }

    public async Task ClearAsync(Guid customerId, CancellationToken ct = default)
    {
        var cart = await LoadAsync(customerId, ct);
        if (cart is not null && cart.Clear()) await SaveAsync(ct);
    }

    private Task<CustomerCart?> LoadAsync(Guid customerId, CancellationToken ct)
        => db.Set<CustomerCart>().Include(c => c.Items).SingleOrDefaultAsync(c => c.CustomerId == customerId, ct);

    private async Task RequireAvailableAsync(Guid productId, int quantity, CancellationToken ct)
    {
        var product = await catalog.GetProductAsync(productId, ct);
        if (product is null || product.IsHidden) throw ApiException.NotFound("product");

        var quantities = await stock.GetStockAsync([productId], ct);
        if (quantities.GetValueOrDefault(productId) < quantity)
            throw ApiException.BadRequest(MessageCodes.OutOfStock, "product");
    }

    private async Task<CartDto> DescribeAsync(Guid customerId, CustomerCart? cart, CancellationToken ct)
    {
        if (cart is null || cart.Items.Count == 0) return new CartDto(customerId, []);
        var ids = cart.Items.Select(i => i.ProductId).ToArray();
        var products = (await catalog.GetProductsAsync(ids, ct)).ToDictionary(p => p.Id);
        var quantities = await stock.GetStockAsync(ids, ct);
        return new CartDto(customerId, cart.Items.OrderBy(i => i.ProductId).Select(item =>
        {
            var product = products.GetValueOrDefault(item.ProductId);
            return new CartItemDto(item.ProductId, product?.Name ?? item.ProductId.ToString(),
                product?.Price ?? 0m, item.Quantity)
            {
                IsAvailable = product is { IsHidden: false } && quantities.GetValueOrDefault(item.ProductId) >= item.Quantity
            };
        }).ToArray());
    }

    private async Task<CartDto> SaveAndDescribeAsync(CustomerCart cart, CancellationToken ct)
    {
        var result = await DescribeAsync(cart.CustomerId, cart, ct);
        await SaveAsync(ct);
        return result;
    }

    private async Task SaveAsync(CancellationToken ct)
    {
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { throw ApiException.Conflict(); }
        catch (DbUpdateException e) when (e.InnerException is PostgresException
            { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: "pk_carts" or "pk_cart_items" })
        {
            throw ApiException.Conflict();
        }
    }

    private static void ValidateQuantity(int quantity)
    {
        if (quantity is < 1 or > 99)
            throw ApiException.FieldError("quantity", MessageCodes.OutOfRange, "quantity", "1", "99");
    }
}
