namespace Ecommerce.Api.Modules.Inventory.Contracts;

// Chủ module: B.

public sealed record StockLine(Guid ProductId, int Quantity);

public interface IInventoryService
{
    /// <summary>Trừ kho nguyên tử bằng một câu UPDATE có điều kiện; false nếu không đủ hàng (không trừ gì cả).</summary>
    Task<bool> TryReserveAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default);

    /// <summary>Hoàn kho (hủy đơn).</summary>
    Task ReleaseAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default);
}

/// <summary>Đọc tồn kho (tách khỏi <see cref="IInventoryService"/> để không đổi hợp đồng đang dùng).</summary>
public interface IStockReader
{
    Task<IReadOnlyDictionary<Guid, int>> GetStockAsync(IEnumerable<Guid> productIds, CancellationToken ct = default);
}
