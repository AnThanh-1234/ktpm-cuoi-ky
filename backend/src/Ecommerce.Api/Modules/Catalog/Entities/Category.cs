namespace Ecommerce.Api.Modules.Catalog.Entities;

public sealed class Category
{
    private Category() { }

    public Guid Id { get; private set; }
    public Guid? ParentId { get; private set; }
    public string Name { get; private set; } = "";

    /// <summary>Khởi tạo mới một danh mục sản phẩm (ParentId = null nếu là danh mục gốc).</summary>
    public static Category Create(string name, Guid? parentId)
        => new() { Id = Guid.NewGuid(), Name = name.Trim(), ParentId = parentId };

    /// <summary>Đổi tên hiển thị của danh mục (tự cắt khoảng trắng thừa).</summary>
    public void Rename(string name) => Name = name.Trim();
}
