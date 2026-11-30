using Ecommerce.Api.Common.Errors;
using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Inventory.Contracts;
using Ecommerce.Api.Modules.Inventory.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Modules.Inventory.Services;

/// <summary>
/// Tồn kho. Trừ kho chỉ bằng một câu <c>UPDATE ... WHERE quantity &gt;= @n</c> cho mỗi dòng (không đọc rồi ghi),
/// nên hai khách mua cùng lúc không thể làm tồn kho âm. Nhiều dòng chạy trong một transaction: thiếu một
/// dòng là hoàn tác tất cả. Nhánh không-quan-hệ (EF InMemory) chỉ phục vụ test, không dùng ở production.
/// </summary>
public sealed class StockService(AppDbContext db) : IInventoryService, IStockReader
{
    public async Task<bool> TryReserveAsync(IReadOnlyList<StockLine> lines, CancellationToken ct = default)
    {
        var merged = Merge(lines);
        if (merged.Length == 0) return true;

        if (!db.Database.IsRelational()) return await ReserveTrackedAsync(merged, ct);

        // Đang nằm trong transaction của nơi gọi thì dùng tiếp (nơi gọi tự rollback); không thì tự mở.
        await using var own = db.Database.CurrentTransaction is null
            ? await db.Database.BeginTransactionAsync(ct)
            : null;

        foreach (var line in merged)
        {
            var variantKey = StockItem.NormalizeVariantKey(line.VariantId);
            var affected = await db.Set<StockItem>()
                .Where(s => s.ProductId == line.ProductId && s.VariantId == variantKey && s.Quantity >= line.Quantity)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Quantity, x => x.Quantity - line.Quantity), ct);
            if (affected == 0)
            {
                if (own is not null) await own.RollbackAsync(ct);
                else throw new InvalidOperationException("Không đủ tồn kho trong transaction của nơi gọi; hãy rollback.");
                return false;
            }
        }

        if (own is not null) await own.CommitAsync(ct);
        return true;
    }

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

        foreach (var line in merged)
        {
            var variantKey = StockItem.NormalizeVariantKey(line.VariantId);
            await db.Set<StockItem>()
                .Where(s => s.ProductId == line.ProductId && s.VariantId == variantKey)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Quantity, x => x.Quantity + line.Quantity), ct);
        }
    }

    public async Task<IReadOnlyDictionary<Guid, int>> GetStockAsync(IEnumerable<Guid> productIds, CancellationToken ct = default)
    {
        var ids = productIds.Distinct().ToArray();
        if (ids.Length == 0) return new Dictionary<Guid, int>();

        return await db.Set<StockItem>().AsNoTracking()
            .Where(s => ids.Contains(s.ProductId) && s.VariantId == Guid.Empty)
            .ToDictionaryAsync(s => s.ProductId, s => s.Quantity, ct);
    }

    public async Task<IReadOnlyDictionary<Guid, int>> GetVariantStockAsync(IEnumerable<Guid> variantIds, CancellationToken ct = default)
    {
        var ids = variantIds.Where(id => id != Guid.Empty).Distinct().ToArray();
        if (ids.Length == 0) return new Dictionary<Guid, int>();

        return await db.Set<StockItem>().AsNoTracking()
            .Where(s => ids.Contains(s.VariantId) && s.VariantId != Guid.Empty)
            .ToDictionaryAsync(s => s.VariantId, s => s.Quantity, ct);
    }

    /// <summary>Đặt tồn kho tuyệt đối (seller/admin chỉnh qua endpoint tồn kho); tạo dòng nếu chưa có.</summary>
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
