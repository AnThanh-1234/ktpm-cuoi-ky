using Ecommerce.Api.Modules.Catalog.Contracts;
using Ecommerce.Api.Modules.Catalog.Entities;

namespace Ecommerce.Api.Modules.Catalog.Composite;

/// <summary>
/// Mẫu thiết kế Composite — vai trò Leaf (nút lá): đại diện cho 1 sản phẩm cụ thể nằm trong một danh mục.
/// Cùng cài đặt <see cref="ICategoryNode"/> với <see cref="CategoryNode"/> để nút cha có thể gom ID và đếm số lượng đồng nhất.
/// </summary>
public sealed class ProductLeaf(Guid productId) : ICategoryNode
{
    /// <summary>Trả về danh sách gồm đúng 1 phần tử là Id của sản phẩm lá này.</summary>
    public IReadOnlyList<Guid> ProductIds { get; } = [productId];

    /// <summary>Mỗi nút lá sản phẩm luôn đóng góp đúng 1 vào tổng số lượng sản phẩm của danh mục cha.</summary>
    public int ProductCount => 1;
}

/// <summary>
/// Mẫu thiết kế Composite — vai trò Composite (nút nhánh): đại diện cho một danh mục.
/// Một danh mục có thể chứa đồng thời các <see cref="ProductLeaf"/> (sản phẩm trực tiếp) và các <see cref="CategoryNode"/> (danh mục con).
/// Khi gọi <see cref="ProductIds"/> hoặc <see cref="ProductCount"/>, cây tự duyệt đệ quy toàn bộ nhánh con trong 1 lời gọi.
/// </summary>
public sealed class CategoryNode(Guid id, Guid? parentId, string name) : ICategoryNode
{
    // Danh sách con hỗn hợp (gồm cả danh mục con CategoryNode lẫn sản phẩm lá ProductLeaf).
    private readonly List<ICategoryNode> _children = [];

    public Guid Id { get; } = id;
    public Guid? ParentId { get; } = parentId;
    public string Name { get; } = name;

    /// <summary>Chỉ lọc ra các danh mục con (bỏ qua sản phẩm lá) để dựng nhánh cây hiển thị hoặc tìm kiếm theo danh mục.</summary>
    public IReadOnlyList<CategoryNode> SubCategories => _children.OfType<CategoryNode>().ToList();

    /// <summary>Gắn một nút con (danh mục con hoặc sản phẩm lá) vào danh mục hiện tại.</summary>
    public void Add(ICategoryNode child) => _children.Add(child);

    /// <summary>Gom đệ quy toàn bộ Id sản phẩm nằm trong danh mục này và tất cả danh mục con cháu.</summary>
    public IReadOnlyList<Guid> ProductIds => _children.SelectMany(c => c.ProductIds).ToList();

    /// <summary>Đếm đệ quy tổng số sản phẩm của danh mục này và mọi danh mục con cháu (mỗi ProductLeaf trả về 1).</summary>
    public int ProductCount => _children.Sum(c => c.ProductCount);

    /// <summary>
    /// Gom Id của chính danh mục này và toàn bộ danh mục con cháu.
    /// Dùng trong truy vấn lọc sản phẩm: khi khách chọn danh mục cha (vd: "Điện tử"),
    /// hệ thống sẽ lọc WHERE category_id IN (Điện tử, Điện thoại, Laptop, ...).
    /// </summary>
    public IReadOnlyList<Guid> CategoryIds()
        => [Id, .. SubCategories.SelectMany(c => c.CategoryIds())];

    /// <summary>Tìm đệ quy theo chiều sâu (DFS) nút danh mục có Id khớp trong nhánh cây hiện tại; trả null nếu không thấy.</summary>
    public CategoryNode? Find(Guid categoryId)
        => Id == categoryId ? this : SubCategories.Select(c => c.Find(categoryId)).FirstOrDefault(n => n is not null);

    /// <summary>Chuyển đệ quy nút danh mục (kèm tổng ProductCount của cả nhánh và danh sách Children) sang DTO trả về API.</summary>
    public CategoryResponse ToResponse()
        => new(Id, ParentId, Name, ProductCount, SubCategories.Select(c => c.ToResponse()).ToList());

    /// <summary>
    /// Dựng "rừng" danh mục (nhiều cây gốc vì có nhiều danh mục cấp 1 với ParentId = null) từ dữ liệu bảng phẳng đọc lên từ DB.
    /// Thuật toán chạy O(N + M) trong 2 lượt duyệt:
    /// 1. Tạo sẵn Dictionary&lt;Id, CategoryNode&gt; rồi nối từng nút vào nút cha theo ParentId (sắp xếp theo tên A-Z).
    /// 2. Gắn từng sản phẩm (ProductLeaf) vào đúng danh mục sở hữu nó để tính ProductCount chính xác cho toàn cây.
    /// </summary>
    public static IReadOnlyList<CategoryNode> BuildForest(
        IEnumerable<Category> categories, IEnumerable<(Guid ProductId, Guid CategoryId)> products)
    {
        // Bước 1: Ánh xạ toàn bộ dòng Category phẳng thành CategoryNode để tra cứu O(1) theo Id.
        var nodes = categories.ToDictionary(c => c.Id, c => new CategoryNode(c.Id, c.ParentId, c.Name));
        var roots = new List<CategoryNode>();

        // Bước 2: Sắp theo tên rồi gắn mỗi nút vào nút cha; nút nào không có cha (hoặc cha không tồn tại) trở thành nút gốc.
        foreach (var node in nodes.Values.OrderBy(n => n.Name))
        {
            if (node.ParentId is { } pid && nodes.TryGetValue(pid, out var parent)) parent.Add(node);
            else roots.Add(node);
        }

        // Bước 3: Gắn từng sản phẩm đang hiển thị làm ProductLeaf vào danh mục tương ứng.
        foreach (var (productId, categoryId) in products)
            if (nodes.TryGetValue(categoryId, out var owner)) owner.Add(new ProductLeaf(productId));

        return roots;
    }
}
