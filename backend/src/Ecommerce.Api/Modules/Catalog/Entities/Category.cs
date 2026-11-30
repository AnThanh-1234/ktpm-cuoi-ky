namespace Ecommerce.Api.Modules.Catalog.Entities;

public sealed class Category
{
    private Category() { }

    public Guid Id { get; private set; }
    public Guid? ParentId { get; private set; }
    public string Name { get; private set; } = "";

    public static Category Create(string name, Guid? parentId)
        => new() { Id = Guid.NewGuid(), Name = name.Trim(), ParentId = parentId };

    public void Rename(string name) => Name = name.Trim();
}
