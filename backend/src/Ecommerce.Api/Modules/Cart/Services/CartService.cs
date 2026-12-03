using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Cart.Contracts;
using Ecommerce.Api.Modules.Cart.Entities;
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
        var variantKey = CartItem.NormalizeVariantKey(request.VariantId);
        var cart = await LoadAsync(customerId, ct);
        var existingQty = cart?.Items
            .SingleOrDefault(i => i.ProductId == request.ProductId && i.VariantId == variantKey)?.Quantity ?? 0;
        var quantity = request.Quantity + existingQty;
        ValidateQuantity(quantity);
        await RequireAvailableAsync(request.ProductId, request.VariantId, quantity, ct);
        if (cart is null)
        {
            cart = new CustomerCart(customerId);
            db.Add(cart);
        }

        cart.Put(request.ProductId, quantity, request.VariantId);
        return await SaveAndDescribeAsync(cart, ct);
    }

    public async Task<CartDto> UpdateItemAsync(Guid customerId, Guid productId, UpdateCartItemRequest request,
        Guid? variantId = null, CancellationToken ct = default)
    {
        ValidateQuantity(request.Quantity);
        var variantKey = CartItem.NormalizeVariantKey(variantId);
        var cart = await LoadAsync(customerId, ct);
        if (cart is null || cart.Items.All(i => i.ProductId != productId || i.VariantId != variantKey))
            throw ApiException.NotFound("product");

        await RequireAvailableAsync(productId, variantId, request.Quantity, ct);
        cart.Put(productId, request.Quantity, variantId);
        return await SaveAndDescribeAsync(cart, ct);
    }

    public async Task<CartDto> RemoveItemAsync(Guid customerId, Guid productId, Guid? variantId = null,
        CancellationToken ct = default)
    {
        var cart = await LoadAsync(customerId, ct);
        if (cart is not null && cart.Remove(productId, variantId)) return await SaveAndDescribeAsync(cart, ct);
        return await DescribeAsync(customerId, cart, ct);
    }

    public async Task ClearAsync(Guid customerId, CancellationToken ct = default)
    {
        var cart = await LoadAsync(customerId, ct);
        if (cart is not null && cart.Clear()) await SaveAsync(ct);
    }

    private Task<CustomerCart?> LoadAsync(Guid customerId, CancellationToken ct)
        => db.Set<CustomerCart>().Include(c => c.Items).SingleOrDefaultAsync(c => c.CustomerId == customerId, ct);

    private async Task RequireAvailableAsync(Guid productId, Guid? variantId, int quantity, CancellationToken ct)
    {
        var product = await catalog.GetProductAsync(productId, ct);
        if (product is null || product.IsHidden) throw ApiException.NotFound("product");

        var variants = product.Variants ?? [];
        if (variants.Count > 0)
        {
            if (variantId is not { } requestedVariantId || requestedVariantId == Guid.Empty)
                throw ApiException.FieldError("variantId", MessageCodes.Required, "variant");
            if (variants.All(v => v.Id != requestedVariantId))
                throw ApiException.NotFound("variant");

            var variantQuantities = await stock.GetVariantStockAsync([requestedVariantId], ct);
            if (variantQuantities.GetValueOrDefault(requestedVariantId) < quantity)
                throw ApiException.BadRequest(MessageCodes.OutOfStock, "product");
            return;
        }

        if (variantId is { } unexpectedVariantId && unexpectedVariantId != Guid.Empty)
            throw ApiException.NotFound("variant");

        var quantities = await stock.GetStockAsync([productId], ct);
        if (quantities.GetValueOrDefault(productId) < quantity)
            throw ApiException.BadRequest(MessageCodes.OutOfStock, "product");
    }

    private async Task<CartDto> DescribeAsync(Guid customerId, CustomerCart? cart, CancellationToken ct)
    {
        if (cart is null || cart.Items.Count == 0) return new CartDto(customerId, []);
        var ids = cart.Items.Select(i => i.ProductId).Distinct().ToArray();
        var products = (await catalog.GetProductsAsync(ids, ct)).ToDictionary(p => p.Id);

        var simpleProductIds = cart.Items
            .Where(i => i.VariantId == Guid.Empty)
            .Select(i => i.ProductId)
            .Distinct()
            .ToArray();
        var variantIds = cart.Items
            .Where(i => i.VariantId != Guid.Empty)
            .Select(i => i.VariantId)
            .Distinct()
            .ToArray();

        var quantities = simpleProductIds.Length > 0
            ? await stock.GetStockAsync(simpleProductIds, ct)
            : new Dictionary<Guid, int>();
        var variantQuantities = variantIds.Length > 0
            ? await stock.GetVariantStockAsync(variantIds, ct)
            : new Dictionary<Guid, int>();

        return new CartDto(customerId, cart.Items
            .OrderBy(i => i.ProductId)
            .ThenBy(i => i.VariantId)
            .Select(item =>
            {
                var product = products.GetValueOrDefault(item.ProductId);
                if (item.VariantId != Guid.Empty)
                {
                    var variant = product?.Variants?.FirstOrDefault(v => v.Id == item.VariantId);
                    return new CartItemDto(
                        item.ProductId,
                        product?.Name ?? item.ProductId.ToString(),
                        variant?.Price ?? 0m,
                        item.Quantity,
                        item.VariantId,
                        variant?.FormatLabel())
                    {
                        ImageUrl = variant?.ImageUrl,
                        Sku = variant?.Sku,
                        IsAvailable = product is { IsHidden: false }
                            && variant is not null
                            && variantQuantities.GetValueOrDefault(item.VariantId) >= item.Quantity
                    };
                }

                var hasVariants = product?.Variants is { Count: > 0 };
                return new CartItemDto(
                    item.ProductId,
                    product?.Name ?? item.ProductId.ToString(),
                    product?.Price ?? 0m,
                    item.Quantity)
                {
                    IsAvailable = product is { IsHidden: false }
                        && !hasVariants
                        && quantities.GetValueOrDefault(item.ProductId) >= item.Quantity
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
