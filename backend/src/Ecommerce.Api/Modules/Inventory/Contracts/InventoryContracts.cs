namespace Ecommerce.Api.Modules.Inventory.Contracts;


public sealed record StockLine(Guid ProductId, int Quantity, Guid? VariantId = null);

public interface IInventoryService
{
    Task<bool> TryReserveAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default);

    Task ReleaseAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default);
}

public interface IStockReader
{
    Task<IReadOnlyDictionary<Guid, int>> GetStockAsync(IEnumerable<Guid> productIds, CancellationToken ct = default);

    Task<IReadOnlyDictionary<Guid, int>> GetVariantStockAsync(IEnumerable<Guid> variantIds, CancellationToken ct = default);
}
