using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Catalog.Entities;

namespace Ecommerce.Api.Modules.Catalog.Composite;

/// <summary>Composite (lá): một sản phẩm.</summary>
public sealed class ProductLeaf(Guid productId) : ICategoryNode
{
    public IReadOnlyList<Guid> ProductIds { get; } = [productId];
    public int ProductCount => 1;
}

/// <summary>
/// Composite (nút): danh mục chứa sản phẩm (lá) và danh mục con (nút).
/// <see cref="ProductIds"/>/<see cref="ProductCount"/> duyệt đệ quy cả nhánh con trong một lời gọi.
/// </summary>
public sealed class CategoryNode(Guid id, Guid? parentId, string name) : ICategoryNode
{
    private readonly List<ICategoryNode> _children = [];

    public Guid Id { get; } = id;
    public Guid? ParentId { get; } = parentId;
    public string Name { get; } = name;
    public IReadOnlyList<CategoryNode> SubCategories => _children.OfType<CategoryNode>().ToList();

    /// <summary>Gắn một nút con (danh mục con hoặc sản phẩm lá) vào danh mục hiện tại.</summary>
    public void Add(ICategoryNode child) => _children.Add(child);

    /// <summary>Gom đệ quy toàn bộ Id sản phẩm nằm trong danh mục này và tất cả danh mục con.</summary>
    public IReadOnlyList<Guid> ProductIds => _children.SelectMany(c => c.ProductIds).ToList();

    /// <summary>Đếm đệ quy tổng số sản phẩm của danh mục này và mọi danh mục con.</summary>
    public int ProductCount => _children.Sum(c => c.ProductCount);

    /// <summary>Id của danh mục này và mọi danh mục con cháu (dùng để lọc sản phẩm theo nhánh).</summary>
    public IReadOnlyList<Guid> CategoryIds()
        => [Id, .. SubCategories.SelectMany(c => c.CategoryIds())];

    /// <summary>Tìm đệ quy nút danh mục có Id khớp trong nhánh cây hiện tại; trả null nếu không thấy.</summary>
    public CategoryNode? Find(Guid categoryId)
        => Id == categoryId ? this : SubCategories.Select(c => c.Find(categoryId)).FirstOrDefault(n => n is not null);

    /// <summary>Chuyển đệ quy nút danh mục (kèm ProductCount và nhánh con) sang DTO trả về API.</summary>
    public CategoryResponse ToResponse()
        => new(Id, ParentId, Name, ProductCount, SubCategories.Select(c => c.ToResponse()).ToList());

    /// <summary>Dựng rừng danh mục từ dữ liệu phẳng; sản phẩm gắn vào danh mục của nó.</summary>
    public static IReadOnlyList<CategoryNode> BuildForest(
        IEnumerable<Category> categories, IEnumerable<(Guid ProductId, Guid CategoryId)> products)
    {
        var nodes = categories.ToDictionary(c => c.Id, c => new CategoryNode(c.Id, c.ParentId, c.Name));
        var roots = new List<CategoryNode>();
        foreach (var node in nodes.Values.OrderBy(n => n.Name))
        {
            if (node.ParentId is { } pid && nodes.TryGetValue(pid, out var parent)) parent.Add(node);
            else roots.Add(node);
        }
        foreach (var (productId, categoryId) in products)
            if (nodes.TryGetValue(categoryId, out var owner)) owner.Add(new ProductLeaf(productId));
        return roots;
    }
}
