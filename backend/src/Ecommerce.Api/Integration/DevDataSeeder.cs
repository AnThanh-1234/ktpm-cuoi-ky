using Ecommerce.Api.Common.Languages;
using Ecommerce.Api.Common.Persistence;
using Ecommerce.Api.Modules.Catalog.Entities;
using Ecommerce.Api.Modules.Identity.Contracts;
using Ecommerce.Api.Modules.Identity.Entities;
using Ecommerce.Api.Modules.Inventory.Entities;
using Microsoft.EntityFrameworkCore;

namespace Ecommerce.Api.Integration;

/// <summary>
/// Dữ liệu mẫu để demo (chỉ Development, DB quan hệ, và chỉ khi chưa có danh mục nào):
/// một người bán, cây danh mục, vài sản phẩm có tồn kho. Đặt <c>Seed:SampleData=false</c> để tắt.
/// Nằm ở Integration/ nên được phép dùng entity của nhiều module (composition root).
/// </summary>
public static class DevDataSeeder
{
    public const string SellerEmail = "seller@shop.local";
    public const string SellerPassword = "Seller@123456";

    public static async Task SeedDevDataAsync(this WebApplication app)
    {
        if (!app.Environment.IsDevelopment() || !app.Configuration.GetValue("Seed:SampleData", true)) return;

        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        if (!db.Database.IsRelational()) return;

        await SeedAsync(db);
    }

    public static async Task SeedAsync(AppDbContext db, CancellationToken ct = default)
    {
        if (await db.Set<Category>().AnyAsync(ct)) return;

        var seller = await db.Set<User>().FirstOrDefaultAsync(u => u.Email == SellerEmail, ct);
        if (seller is null)
        {
            seller = User.Create("Cửa hàng mẫu", SellerEmail, BCrypt.Net.BCrypt.HashPassword(SellerPassword),
                Roles.Seller, LanguageService.Default);
            db.Set<User>().Add(seller);
        }

        var electronics = Category.Create("Điện tử", null);
        var phones = Category.Create("Điện thoại", electronics.Id);
        var laptops = Category.Create("Laptop", electronics.Id);
        var fashion = Category.Create("Thời trang", null);
        db.Set<Category>().AddRange(electronics, phones, laptops, fashion);

        (Category Cat, string Name, decimal Price, int Stock)[] items =
        [
            (phones, "Điện thoại Alpha 128GB", 7_990_000m, 25),
            (phones, "Điện thoại Beta 256GB", 12_490_000m, 15),
            (phones, "Điện thoại Gamma Mini", 4_990_000m, 40),
            (laptops, "Laptop Văn phòng 14 inch", 13_900_000m, 10),
            (laptops, "Laptop Gaming 15 inch", 24_500_000m, 5),
            (electronics, "Tai nghe không dây", 890_000m, 60),
            (electronics, "Sạc dự phòng 20.000mAh", 450_000m, 80),
            (fashion, "Áo thun cotton", 199_000m, 100),
            (fashion, "Quần jeans nam", 399_000m, 50),
            (fashion, "Giày thể thao", 799_000m, 30),
        ];
        foreach (var (cat, name, price, stock) in items)
        {
            var product = Product.Create(seller.Id, cat.Id, name, $"{name} - hàng mẫu để demo.", price, null, stock);
            product.ClearEvents();   // seeder không đi qua EventBus: tạo dòng tồn kho trực tiếp bên dưới
            db.Set<Product>().Add(product);
            db.Set<StockItem>().Add(StockItem.Create(product.Id, stock));
        }

        await db.SaveChangesAsync(ct);
    }
}
