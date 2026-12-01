namespace Ecommerce.Api.Modules.Inventory.Contracts;

// Chủ module: B.

/// <summary>Dòng trừ/hoàn kho. VariantId = null nghĩa là tồn kho cấp sản phẩm (không có biến thể).</summary>
public sealed record StockLine(Guid ProductId, int Quantity, Guid? VariantId = null);

public interface IInventoryService
{
    /// <summary>Trừ kho nguyên tử bằng một câu UPDATE có điều kiện; false nếu không đủ hàng (không trừ gì cả).</summary>
    Task<bool> TryReserveAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default);

    /// <summary>Hoàn kho (hủy đơn).</summary>
    Task ReleaseAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default);
}

/// <summary>Đọc tồn kho (ISP: tách khỏi <see cref="IInventoryService"/> cho module chỉ cần đọc như Catalog).</summary>
public interface IStockReader
{
    /// <summary>Đọc tồn kho cấp sản phẩm (không có biến thể).</summary>
    Task<IReadOnlyDictionary<Guid, int>> GetStockAsync(IEnumerable<Guid> productIds, CancellationToken ct = default);

    /// <summary>Đọc tồn kho theo từng biến thể (SKU).</summary>
    Task<IReadOnlyDictionary<Guid, int>> GetVariantStockAsync(IEnumerable<Guid> variantIds, CancellationToken ct = default);
}
