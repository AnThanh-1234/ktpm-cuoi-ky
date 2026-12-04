using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Inventory.Entities;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using NpgsqlTypes;

namespace Ecommerce.Api.Modules.Inventory.Services;

/// <summary>
/// Tồn kho. Trừ kho nguyên tử bằng câu <c>UPDATE ... WHERE quantity &gt;= @n</c> (không đọc rồi ghi),
/// nên nhiều khách mua cùng lúc không thể làm tồn kho âm. Trên PostgreSQL, giỏ hàng nhiều dòng dùng 1 câu
/// <c>UPDATE ... FROM unnest(...)</c> duy nhất trong transaction để giảm còn 1 round-trip DB.
/// Nhánh không-quan-hệ (EF InMemory) chỉ phục vụ test, không dùng ở production.
/// </summary>
public sealed class StockService(AppDbContext db) : IInventoryService, IStockReader
{
    private const string BulkReservePostgresSql = """
        UPDATE stock_items AS s
        SET quantity = s.quantity - v.qty
        FROM unnest(@p_ids, @v_ids, @qtys) AS v(product_id, variant_id, qty)
        WHERE s.product_id = v.product_id
          AND s.variant_id = v.variant_id
          AND s.quantity >= v.qty
        """;

    private const string BulkReleasePostgresSql = """
        UPDATE stock_items AS s
        SET quantity = s.quantity + v.qty
        FROM unnest(@p_ids, @v_ids, @qtys) AS v(product_id, variant_id, qty)
        WHERE s.product_id = v.product_id
          AND s.variant_id = v.variant_id
        """;

    /// <summary>
    /// Trừ kho nguyên tử cho toàn bộ các dòng hàng trong cùng 1 transaction (all-or-nothing):
    /// - Gộp các dòng trùng (ProductId, VariantId) và sắp thứ tự khóa cố định để tránh deadlock giữa các phiên checkout đồng thời.
    /// - Nếu nơi gọi (vd: CheckoutFacade) đã mở transaction sẵn, dùng savepoint <c>reserve_stock</c> để rollback cục bộ khi thiếu hàng.
    /// - Trên PostgreSQL với giỏ &gt;= 2 món, chạy duy nhất 1 câu <c>UPDATE ... FROM unnest(...)</c>; nếu số dòng ảnh hưởng &lt; tổng số món
    ///   nghĩa là ít nhất 1 món không đủ tồn kho -&gt; rollback toàn bộ và trả <c>false</c>.
    /// </summary>
    public async Task<bool> TryReserveAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
    {
        var merged = Merge(lines);
        if (merged.Length == 0) return true;

        // Nhánh dự phòng cho EF InMemory (chỉ xuất hiện khi chạy unit test không có CSDL quan hệ).
        if (!db.Database.IsRelational()) return await ReserveTrackedAsync(merged, ct);

        // Nếu caller đã mở transaction thì tái sử dụng và tạo savepoint; ngược lại tự mở transaction riêng.
        await using var own = db.Database.CurrentTransaction is null
            ? await db.Database.BeginTransactionAsync(ct)
            : null;
        var transaction = own ?? db.Database.CurrentTransaction!;
        const string savepoint = "reserve_stock";
        if (own is null) await transaction.CreateSavepointAsync(savepoint, ct);

        if (merged.Length > 1 && db.Database.IsNpgsql())
        {
            // Tối ưu cho PostgreSQL: trừ hàng loạt nhiều SKU chỉ trong 1 round-trip DB duy nhất.
            var affected = await db.Database.ExecuteSqlRawAsync(
                BulkReservePostgresSql, BuildUnnestParams(merged), ct);
            if (affected != merged.Length)
            {
                if (own is not null) await own.RollbackAsync(ct);
                else await transaction.RollbackToSavepointAsync(savepoint, ct);
                return false;
            }
        }
        else
        {
            // Trừ từng dòng bằng UPDATE nguyên tử WHERE quantity >= qty (tương thích cả PostgreSQL lẫn SQLite trong test).
            foreach (var line in merged)
            {
                var variantKey = StockItem.NormalizeVariantKey(line.VariantId);
                var affected = await db.Set<StockItem>()
                    .Where(s => s.ProductId == line.ProductId && s.VariantId == variantKey && s.Quantity >= line.Quantity)
                    .ExecuteUpdateAsync(s => s.SetProperty(x => x.Quantity, x => x.Quantity - line.Quantity), ct);
                if (affected == 0)
                {
                    if (own is not null) await own.RollbackAsync(ct);
                    else await transaction.RollbackToSavepointAsync(savepoint, ct);
                    return false;
                }
            }
        }

        if (own is not null) await own.CommitAsync(ct);
        else await transaction.ReleaseSavepointAsync(savepoint, ct);
        return true;
    }

    /// <summary>
    /// Hoàn lại tồn kho (cộng tăng <c>quantity</c> nguyên tử trực tiếp trên DB) khi khách hủy đơn hoặc thanh toán MoMo thất bại.
    /// Trên PostgreSQL với nhiều dòng hàng sẽ dùng 1 câu bulk <c>UPDATE ... FROM unnest(...)</c> duy nhất.
    /// </summary>
    public async Task ReleaseAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
    {
        var merged = Merge(lines);
        if (merged.Length == 0) return;

        if (!db.Database.IsRelational())
        {
            foreach (var line in merged)
            {
                var variantKey = StockItem.NormalizeVariantKey(line.VariantId);
                if (await db.Set<StockItem>().FindAsync([line.ProductId, variantKey], ct) is { } item)
                    item.Set(item.Quantity + line.Quantity);
            }
            await db.SaveChangesAsync(ct);
            return;
        }

        if (merged.Length > 1 && db.Database.IsNpgsql())
        {
            await db.Database.ExecuteSqlRawAsync(
                BulkReleasePostgresSql, BuildUnnestParams(merged), ct);
            return;
        }

        foreach (var line in merged)
        {
            var variantKey = StockItem.NormalizeVariantKey(line.VariantId);
            await db.Set<StockItem>()
                .Where(s => s.ProductId == line.ProductId && s.VariantId == variantKey)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Quantity, x => x.Quantity + line.Quantity), ct);
        }
    }

    /// <summary>Đọc tồn kho cấp sản phẩm (VariantId == Guid.Empty) cho danh sách ProductId.</summary>
    public async Task<IReadOnlyDictionary<Guid, int>> GetStockAsync(IEnumerable<Guid> productIds, CancellationToken ct = default)
    {
        var ids = productIds.Distinct().ToArray();
        if (ids.Length == 0) return new Dictionary<Guid, int>();

        return await db.Set<StockItem>().AsNoTracking()
            .Where(s => ids.Contains(s.ProductId) && s.VariantId == Guid.Empty)
            .ToDictionaryAsync(s => s.ProductId, s => s.Quantity, ct);
    }

    /// <summary>Đọc tồn kho thực tế theo từng biến thể SKU cho danh sách VariantId.</summary>
    public async Task<IReadOnlyDictionary<Guid, int>> GetVariantStockAsync(IEnumerable<Guid> variantIds, CancellationToken ct = default)
    {
        var ids = variantIds.Where(id => id != Guid.Empty).Distinct().ToArray();
        if (ids.Length == 0) return new Dictionary<Guid, int>();

        return await db.Set<StockItem>().AsNoTracking()
            .Where(s => ids.Contains(s.VariantId) && s.VariantId != Guid.Empty)
            .ToDictionaryAsync(s => s.VariantId, s => s.Quantity, ct);
    }

    /// <summary>
    /// Đặt tồn kho tuyệt đối cho 1 sản phẩm đơn hoặc 1 biến thể SKU (chỉ Seller sở hữu gọi qua <c>PUT /products/{id}/stock</c>).
    /// Nếu dòng tồn kho chưa tồn tại trong <c>stock_items</c> sẽ tự tạo mới (upsert an toàn).
    /// </summary>
    public async Task SetStockAsync(Guid productId, int quantity, Guid? variantId = null, CancellationToken ct = default)
    {
        if (quantity < 0) throw ApiException.FieldError("quantity", MessageCodes.OutOfRange, "quantity");

        var variantKey = StockItem.NormalizeVariantKey(variantId);
        if (db.Database.IsRelational())
        {
            var affected = await db.Set<StockItem>()
                .Where(s => s.ProductId == productId && s.VariantId == variantKey)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Quantity, quantity), ct);
            if (affected > 0) return;
        }
        else if (await db.Set<StockItem>().FindAsync([productId, variantKey], ct) is { } existing)
        {
            existing.Set(quantity);
            await db.SaveChangesAsync(ct);
            return;
        }

        db.Set<StockItem>().Add(StockItem.Create(productId, quantity, variantId));
        await db.SaveChangesAsync(ct);
    }

    /// <summary>
    /// Đặt tồn kho hàng loạt cho nhiều biến thể của cùng 1 sản phẩm trong duy nhất 1 transaction + 1 lượt <c>SaveChangesAsync</c>.
    /// Nếu cùng 1 VariantId xuất hiện nhiều lần trong danh sách đầu vào, giá trị đứng sau sẽ ghi đè giá trị trước (last-write-wins).
    /// </summary>
    public async Task SetStockBatchAsync(
        Guid productId,
        IReadOnlyList<(Guid? VariantId, int Quantity)> items,
        CancellationToken ct = default)
    {
        if (items.Count == 0) return;

        // Chuẩn hóa khóa VariantId và kiểm tra số lượng >= 0 trước khi chạm DB.
        var deduped = new Dictionary<Guid, (Guid? VariantId, int Quantity)>();
        foreach (var (variantId, quantity) in items)
        {
            if (quantity < 0) throw ApiException.FieldError("quantity", MessageCodes.OutOfRange, "quantity");
            deduped[StockItem.NormalizeVariantKey(variantId)] = (variantId, quantity);
        }

        await using var own = db.Database.IsRelational() && db.Database.CurrentTransaction is null
            ? await db.Database.BeginTransactionAsync(ct)
            : null;

        // Tải 1 lần toàn bộ dòng tồn kho hiện có của các VariantId cần sửa để quyết định update hay insert.
        var keys = deduped.Keys.ToArray();
        var existing = await db.Set<StockItem>()
            .Where(s => s.ProductId == productId && keys.Contains(s.VariantId))
            .ToDictionaryAsync(s => s.VariantId, ct);

        // Duyệt theo thứ tự VariantKey tăng dần để giữ thứ tự khóa dòng nhất quán trong DB.
        foreach (var (variantKey, (variantId, quantity)) in deduped.OrderBy(kv => kv.Key))
        {
            if (existing.TryGetValue(variantKey, out var row))
                row.Set(quantity);
            else
                db.Set<StockItem>().Add(StockItem.Create(productId, quantity, variantId));
        }

        await db.SaveChangesAsync(ct);
        if (own is not null) await own.CommitAsync(ct);
    }

    /// <summary>Tạo 3 tham số mảng PostgreSQL (p_ids, v_ids, qtys) cho câu SQL bulk UPDATE ... FROM unnest(...).</summary>
    private static object[] BuildUnnestParams(StockLine[] merged) =>
    [
        new NpgsqlParameter("p_ids", NpgsqlDbType.Array | NpgsqlDbType.Uuid)
            { Value = merged.Select(l => l.ProductId).ToArray() },
        new NpgsqlParameter("v_ids", NpgsqlDbType.Array | NpgsqlDbType.Uuid)
            { Value = merged.Select(l => StockItem.NormalizeVariantKey(l.VariantId)).ToArray() },
        new NpgsqlParameter("qtys", NpgsqlDbType.Array | NpgsqlDbType.Integer)
            { Value = merged.Select(l => l.Quantity).ToArray() },
    ];

    /// <summary>Kiểm tra số lượng > 0, gộp các dòng trùng (ProductId, VariantId) và sắp xếp theo khóa để tránh deadlock.</summary>
    private static StockLine[] Merge(IReadOnlyList<StockLine> lines)
    {
        if (lines.Any(l => l.Quantity <= 0)) throw ApiException.BadRequest(MessageCodes.BadBody);
        // Gộp cùng (ProductId, VariantId) và sắp theo khóa để mọi giao dịch khóa dòng theo cùng một thứ tự (tránh deadlock).
        return lines
            .GroupBy(l => (l.ProductId, VariantKey: StockItem.NormalizeVariantKey(l.VariantId)))
            .Select(g => new StockLine(
                g.Key.ProductId,
                g.Sum(l => l.Quantity),
                g.Key.VariantKey == Guid.Empty ? null : g.Key.VariantKey))
            .OrderBy(l => l.ProductId)
            .ThenBy(l => StockItem.NormalizeVariantKey(l.VariantId))
            .ToArray();
    }

    /// <summary>Nhánh trừ kho dự phòng cho EF InMemory (chỉ dùng trong unit test khi không có SQL quan hệ).</summary>
    private async Task<bool> ReserveTrackedAsync(StockLine[] lines, CancellationToken ct)
    {
        var items = new List<(StockItem Item, int Quantity)>();
        foreach (var line in lines)
        {
            var variantKey = StockItem.NormalizeVariantKey(line.VariantId);
            var item = await db.Set<StockItem>().FindAsync([line.ProductId, variantKey], ct);
            if (item is null || item.Quantity < line.Quantity) return false;
            items.Add((item, line.Quantity));
        }
        foreach (var (item, quantity) in items) item.Set(item.Quantity - quantity);
        await db.SaveChangesAsync(ct);
        return true;
    }
}
