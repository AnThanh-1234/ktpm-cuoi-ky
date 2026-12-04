# Tài liệu Tổng hợp, Kiến trúc & Ôn Vấn đáp — Phần B (Catalog, Inventory & Seller)

Tài liệu này tổng hợp toàn bộ công việc của **Thành viên B** trong dự án **Ecommerce (KTPM cuối kỳ)**:
- **Backend:** `Modules/Catalog` và `Modules/Inventory`
- **Frontend:** Trang chủ/Tìm kiếm (`(home)`), Chi tiết sản phẩm (`products/[id]`), Quản lý sản phẩm (`seller/products`) và Quản lý đơn hàng của shop (`seller/orders`)
- **Kiến trúc & Mẫu thiết kế đảm nhiệm:** **Composite** (cây danh mục), **Observer** (đồng bộ tồn kho qua EventBus), **Trừ kho nguyên tử** (`ExecuteUpdateAsync`), và **Biểu đồ Class (Logical View — 4+1)**.

---

## 1. Phần B đã làm những gì? Đối chiếu Chức năng ↔ File sửa/thêm

### 1.1. Phần nền tảng đã merge ở PR #6 (`feature/catalog-inventory`)
- **Catalog CRUD & RBAC:** API công khai (`GET /products`, `GET /products/{id}`, `GET /categories`), API Seller (`GET/POST/PUT/DELETE /seller/products`, kiểm tra quyền sở hữu `SellerId`), API Admin (`GET/DELETE /admin/products`, `hide`/`unhide`, `POST/DELETE /admin/categories`).
- **Cây danh mục (Composite):** `ICategoryNode`, `CategoryNode`, `ProductLeaf` tính `ProductCount` & lọc sản phẩm của cả nhánh danh mục con.
- **Tồn kho nguyên tử (Inventory):** `StockService` (`TryReserveAsync`, `ReleaseAsync`, `SetStockAsync`), `StockController` (`PUT /products/{id}/stock`), Observer `ProductCreatedEvent`/`ProductDeletedEvent`.
- **Dữ liệu mẫu & Kiểm thử:** `DevDataSeeder` (1 Seller mẫu, 4 danh mục, 10 sản phẩm có tồn kho), `CatalogTests`, `StockServiceTests` (test SQLite thật với 30 người mua đồng thời), E2E `frontend/e2e/catalog.mjs`.
- **FE cơ bản:** Trang chủ (tìm kiếm + lọc danh mục + phân trang), Chi tiết sản phẩm, Seller quản lý sản phẩm.

### 1.2. Các chức năng mới & cải tiến trên nhánh `feature/seller-orders`

| # | Chức năng đã thêm / sửa | Chi tiết nghiệp vụ | Các file đã thêm / sửa |
| :- | :--- | :--- | :--- |
| **1** | **Trang quản lý đơn hàng của Seller (`/seller/orders`)** | Xem danh sách đơn có sản phẩm của shop (phân trang `DataTable` + đồng bộ URL), xem modal chi tiết địa chỉ & mặt hàng của shop (`sellerSubtotal`), chuyển trạng thái đơn hợp lệ theo State machine của D (`Pending + COD → Confirmed → Shipping → Delivered`, `Paid → Confirmed`; đơn `Pending + Momo` hiện *"Chờ thanh toán"*), xử lý riêng lỗi `403` đơn nhiều seller bằng dialog thay vì chuyển `/403`, bảo vệ route bằng `useRequireRole([Role.SELLER])`. | **FE mới:**<br>- [`seller/orders/page.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/orders/page.tsx)<br>- [`seller/orders/_use-seller-orders.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/orders/_use-seller-orders.ts)<br>- [`seller/orders/_styles.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/orders/_styles.ts)<br>- [`seller/orders/_interface.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/orders/_interface.ts)<br>- [`seller/orders/index.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/orders/index.ts)<br>**FE sửa:**<br>- [`routes.ts`](../frontend/src/app/routes.ts)<br>- [`constants.ts`](../frontend/src/shared/constants.ts)<br>- [`order.interface.ts`](../frontend/src/shared/interfaces/order.interface.ts)<br>- [`header/page.tsx`](../frontend/src/components/header/page.tsx)<br>- [`vi.json`](../frontend/src/i18n/languages/vi.json), [`en.json`](../frontend/src/i18n/languages/en.json) |
| **2** | **Hover & click vào hàng sản phẩm để xem/sửa** | Bỏ nút `"Sửa"` (trước đó bị cắt thành `S...`) ở bảng `/seller/products`; thêm hiệu ứng hover mượt và click trực tiếp vào hàng để mở hộp thoại xem & sửa; chặn `stopPropagation()` ở nút `"Xóa"` để không mở nhầm form sửa. | **FE sửa:**<br>- [`components/table/_interface.ts`](../frontend/src/components/table/_interface.ts)<br>- [`components/table/_styles.ts`](../frontend/src/components/table/_styles.ts)<br>- [`components/table/page.tsx`](../frontend/src/components/table/page.tsx)<br>- [`seller/products/page.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/page.tsx)<br>- [`e2e/catalog.mjs`](../frontend/e2e/catalog.mjs) |
| **3** | **Upload nhiều ảnh sản phẩm, bảo mật magic bytes & dọn ảnh mồ côi** | Upload nhiều file ảnh (`POST /seller/products/images`, `multipart/form-data`, ≤ 10 ảnh/SP, ≤ 5MB/ảnh, JPG/PNG/WEBP/GIF). Tách `IProductImageValidator` (kiểm tra chữ ký nhị phân **magic bytes** thật khớp đuôi tệp + allowlist URL `/uploads/products/...` hoặc `https://`) và `IProductImageStorage` (lưu theo `Uploads:Root`, tạo thư mục lười lúc upload thay vì ở `Program.cs`, phục vụ qua `ProductUploadsController`, tự động xóa file mồ côi khi gỡ ảnh hoặc xóa sản phẩm). | **BE mới/sửa:**<br>- [`ProductImageValidator.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Services/ProductImageValidator.cs) *(mới)*<br>- [`IProductImageStorage.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Services/IProductImageStorage.cs) *(mới)*<br>- [`Product.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Entities/Product.cs), [`CatalogConfiguration.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Persistence/CatalogConfiguration.cs)<br>- [`CatalogContracts.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Contracts/CatalogContracts.cs), [`CatalogControllers.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Controllers/CatalogControllers.cs), [`CatalogService.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Services/CatalogService.cs)<br>- [`Program.cs`](../backend/src/Ecommerce.Api/Program.cs), [`.gitignore`](../.gitignore)<br>**FE sửa:**<br>- [`environment.ts`](../frontend/src/shared/environment.ts), [`constants.ts`](../frontend/src/shared/constants.ts), [`product.interface.ts`](../frontend/src/shared/interfaces/product.interface.ts)<br>- [`seller/products/_use-product-images.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/_use-product-images.ts), [`_product-images-field.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/_product-images-field.tsx)<br>- [`(home)/page.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/%28home%29/page.tsx), [`products/[id]/page.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/products/%5Bid%5D/page.tsx) |
| **4** | **Bắt buộc nhập mô tả chi tiết sản phẩm** | Không cho phép bỏ trống `Description` khi tạo/sửa sản phẩm: BE trả `422` theo trường `description`, FE gắn `isRequired` và validate client; đồng bộ bản dịch `items.description`, `items.variant`, `items.imageUrls` cả vi/en. | **BE sửa:**<br>- [`CatalogContracts.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Contracts/CatalogContracts.cs)<br>- [`lang.vi.json`](../backend/src/Ecommerce.Api/Common/Languages/lang.vi.json), [`lang.en.json`](../backend/src/Ecommerce.Api/Common/Languages/lang.en.json)<br>- [`CatalogTests.cs`](../backend/tests/Ecommerce.Tests/Unit/CatalogTests.cs)<br>**FE sửa:**<br>- [`seller/products/page.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/page.tsx), [`_variant-matrix.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/_variant-matrix.ts)<br>- [`vi.json`](../frontend/src/i18n/languages/vi.json), [`en.json`](../frontend/src/i18n/languages/en.json)<br>- [`e2e/catalog.mjs`](../frontend/e2e/catalog.mjs) |
| **5** | **Biến thể SKU xuyên suốt Catalog → Inventory → Cart → Ordering (Option B)** | **Single Source of Truth:** bỏ `ProductVariant.Stock` và `ProductStockSyncedEvent`; bảng `stock_items` dùng khóa kép `(product_id, variant_id)` (`Guid.Empty` cho sản phẩm đơn). Sửa thông tin sản phẩm **không bao giờ ghi đè tồn kho thật**; chỉnh tồn kho biến thể đi qua `PUT /products/{id}/stock` (`{ quantity, variantId }`). `variants: null` giữ nguyên biến thể; `variants: []` gỡ hết biến thể và dọn dòng tồn kho. `CartContracts` + `Ordering` (`OrderLine.VariantId/VariantLabel`, `CheckoutFacade`, `OrderService.CancelForCustomerAsync`) tính giá đúng SKU, trừ/hoàn kho đúng `VariantId`. Gộp 3 migration thành 1 migration duy nhất. Tách gọn FE `seller/products/` theo SRP. | **BE mới/sửa:**<br>- [`ProductVariant.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Entities/ProductVariant.cs), [`ProductVariantValidator.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Services/ProductVariantValidator.cs) *(mới)*<br>- [`CatalogContracts.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Contracts/CatalogContracts.cs), [`CatalogService.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Services/CatalogService.cs)<br>- [`InventoryContracts.cs`](../backend/src/Ecommerce.Api/Modules/Inventory/Contracts/InventoryContracts.cs), [`StockItem.cs`](../backend/src/Ecommerce.Api/Modules/Inventory/Entities/StockItem.cs), [`StockService.cs`](../backend/src/Ecommerce.Api/Modules/Inventory/Services/StockService.cs), [`StockController.cs`](../backend/src/Ecommerce.Api/Modules/Inventory/Controllers/StockController.cs), [`ProductStockHandlers.cs`](../backend/src/Ecommerce.Api/Modules/Inventory/Handlers/ProductStockHandlers.cs)<br>- [`CartContracts.cs`](../backend/src/Ecommerce.Api/Modules/Cart/Contracts/CartContracts.cs)<br>- [`Order.cs`](../backend/src/Ecommerce.Api/Modules/Ordering/Entities/Order.cs), [`OrderConfiguration.cs`](../backend/src/Ecommerce.Api/Modules/Ordering/Persistence/OrderConfiguration.cs), [`OrderingContracts.cs`](../backend/src/Ecommerce.Api/Modules/Ordering/Contracts/OrderingContracts.cs), [`OrderMapper.cs`](../backend/src/Ecommerce.Api/Modules/Ordering/Services/OrderMapper.cs), [`CheckoutFacade.cs`](../backend/src/Ecommerce.Api/Modules/Ordering/Services/CheckoutFacade.cs), [`OrderService.cs`](../backend/src/Ecommerce.Api/Modules/Ordering/Services/OrderService.cs)<br>- Migration duy nhất [`20261130155802_AddProductMediaVariantsAndOrderVariant.cs`](../backend/src/Ecommerce.Api/Migrations/20261130155802_AddProductMediaVariantsAndOrderVariant.cs)<br>- Tests: [`CatalogTests.cs`](../backend/tests/Ecommerce.Tests/Unit/CatalogTests.cs), [`StockServiceTests.cs`](../backend/tests/Ecommerce.Tests/Unit/StockServiceTests.cs), [`OrderingPaymentTests.cs`](../backend/tests/Ecommerce.Tests/Unit/OrderingPaymentTests.cs)<br>**FE sửa/mới:**<br>- [`seller/products/_variant-matrix.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/_variant-matrix.ts), [`_use-product-variants.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/_use-product-variants.ts), [`_product-variants-field.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/_product-variants-field.tsx), [`_use-seller-products.ts`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/_use-seller-products.ts), [`page.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/products/page.tsx)<br>- [`order.interface.ts`](../frontend/src/shared/interfaces/order.interface.ts), [`seller/orders/page.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/seller/orders/page.tsx), [`products/[id]/page.tsx`](../frontend/src/app/%5Blocale%5D/%28main%29/products/%5Bid%5D/page.tsx) |
| **6** | **Sửa lỗi vòng lặp redirect khi cookie phiên hết hạn** *(kèm test)* | Khi `GET /auth/refresh-token` lỗi `401`, `AuthController.Refresh` xóa cookie httpOnly (`AuthCookies.Clear`) và trả trực tiếp `Responsive` (không re-throw để `ExceptionHandlerMiddleware` không gọi `Response.Clear()` làm mất `Set-Cookie`), FE `redirectToLogin()` xóa `APP_IS_LOGGED` + gọi `POST /auth/logout`. Đã thêm unit test kiểm chứng `Set-Cookie` hết hạn. | **BE sửa:** [`AuthController.cs`](../backend/src/Ecommerce.Api/Modules/Identity/Controllers/AuthController.cs), [`IdentityTests.cs`](../backend/tests/Ecommerce.Tests/Unit/IdentityTests.cs)<br>**FE sửa:** [`api-refresh-token.ts`](../frontend/src/shared/api-refresh-token.ts) |

---

## 2. Cấu trúc file, Kiến trúc (Logical View 4+1) & Design Patterns

### 2.1. Cấu trúc thư mục Phần B

```text
backend/
├─ src/Ecommerce.Api/
│  ├─ Modules/
│  │  ├─ Catalog/
│  │  │  ├─ CatalogModule.cs              # Đăng ký DI (CatalogService, Validators, ImageStorage)
│  │  │  ├─ Contracts/
│  │  │  │  └─ CatalogContracts.cs        # ICatalogService (+Variants), ICategoryNode, DTOs, DomainEvents
│  │  │  ├─ Composite/
│  │  │  │  └─ CategoryNode.cs            # Composite Pattern: CategoryNode (nút) + ProductLeaf (lá)
│  │  │  ├─ Controllers/
│  │  │  │  └─ CatalogControllers.cs      # Products, Categories, SellerProducts, ProductUploads, Admin*
│  │  │  ├─ Entities/
│  │  │  │  ├─ Category.cs                # Entity danh mục (ParentId tự tham chiếu)
│  │  │  │  ├─ Product.cs                 # Aggregate Root (ImageUrls, phát DomainEvents, domain guards)
│  │  │  │  └─ ProductVariant.cs          # Entity biến thể/SKU (Sku, Price, Attributes JSON — không giữ Stock)
│  │  │  ├─ Persistence/
│  │  │  │  └─ CatalogConfiguration.cs    # EF Core mapping, snake_case, JSON ValueConverter
│  │  │  └─ Services/
│  │  │     ├─ CatalogService.cs          # Tìm kiếm, lọc Composite, CRUD Seller/Admin, đọc tồn kho sống
│  │  │     ├─ ProductVariantValidator.cs # SRP: validate 2 nhóm tùy chọn, ≤10 giá trị/nhóm, không trùng tổ hợp
│  │  │     ├─ ProductImageValidator.cs   # SRP/OCP: kiểm tra magic bytes (JPG/PNG/GIF/WebP) + URL allowlist
│  │  │     └─ IProductImageStorage.cs    # DIP/ISP: lưu file lười theo Uploads:Root, phục vụ đọc, dọn file mồ côi
│  │  └─ Inventory/
│  │     ├─ InventoryModule.cs            # Đăng ký DI (StockService, IInventoryService, IStockReader)
│  │     ├─ Contracts/
│  │     │  └─ InventoryContracts.cs      # IInventoryService, IStockReader (+VariantStock), StockLine(+VariantId)
│  │     ├─ Controllers/
│  │     │  └─ StockController.cs         # PUT /products/{id}/stock ({ quantity, variantId? })
│  │     ├─ Entities/
│  │     │  └─ StockItem.cs               # Nguồn sự thật duy nhất về tồn kho: PK (ProductId, VariantId)
│  │     ├─ Handlers/
│  │     │  └─ ProductStockHandlers.cs    # Observer idempotent: Created, VariantCreated, VariantDeleted, Deleted
│  │     ├─ Persistence/
│  │     │  └─ StockItemConfiguration.cs  # EF Core composite PK + CHECK (quantity >= 0)
│  │     └─ Services/
│  │        └─ StockService.cs            # Trừ kho nguyên tử theo (ProductId, VariantId) + Transaction + ReleaseAsync
│  └─ Migrations/
│     ├─ 20261130084527_AddCatalogInventory.cs
│     └─ 20261130155802_AddProductMediaVariantsAndOrderVariant.cs
└─ tests/Ecommerce.Tests/Unit/
   ├─ CatalogTests.cs                     # CRUD, RBAC, 422, Composite, Variants không ghi đè tồn kho, magic bytes & dọn ảnh
   ├─ StockServiceTests.cs                # SQLite thật: 30 buyer sản phẩm đơn & 20 buyer biến thể song song, rollback
   └─ OrderingPaymentTests.cs             # Checkout biến thể: giá SKU, trừ & hoàn kho đúng VariantId

frontend/src/app/[locale]/(main)/
├─ (home)/                                # Trang chủ: tìm kiếm, lọc cây danh mục, lưới sản phẩm, giá "Từ..."
├─ products/[id]/                         # Chi tiết sản phẩm: gallery nhiều ảnh, chọn 2 nhóm tùy chọn, mua hàng/làm mờ hết hàng
├─ seller/products/                       # SRP: _variant-matrix.ts, _use-product-images.ts, _use-product-variants.ts, _product-images-field.tsx, _product-variants-field.tsx, _use-seller-products.ts, page.tsx
└─ seller/orders/                         # Seller quản lý đơn của shop: xem đơn, chi tiết mặt hàng (kèm variantLabel), chuyển trạng thái
```

> **Quy tắc ranh giới (Modular Monolith):** `Catalog` chỉ gọi `IStockReader` (thuộc `Inventory.Contracts`); `Inventory` chỉ nghe sự kiện từ `Catalog.Contracts` (`ProductCreatedEvent`, `ProductVariantCreatedEvent`, `ProductVariantDeletedEvent`, `ProductDeletedEvent`) và gọi `ICatalogService` (thuộc `Catalog.Contracts`). Không module nào chạm vào Entity/Service nội bộ của module khác — được kiểm tự động bằng **NetArchTest** ([ModuleBoundaryTests.cs](../backend/tests/Ecommerce.Tests/Architecture/ModuleBoundaryTests.cs)).

---

### 2.2. Biểu đồ Class — Logical View (4+1 Architecture View)

![Biểu đồ Class Phần B — Logical View (4+1 Architecture)](./images/part-b-logical-class-diagram.png)

<details>
<summary>Xem mã nguồn sơ đồ Mermaid (Class Diagram)</summary>

```mermaid
classDiagram
    direction TB

    namespace Catalog_Contracts {
        class ICatalogService {
            <<interface>>
            +GetProductAsync(productId) Task~ProductDto~
            +GetProductsAsync(productIds) Task~IReadOnlyList~ProductDto~~
        }
        class ICategoryNode {
            <<interface>>
            +ProductIds IReadOnlyList~Guid~
            +ProductCount int
        }
        class ProductCreatedEvent {
            +ProductId Guid
            +SellerId Guid
            +InitialStock int
        }
        class ProductStockSyncedEvent {
            +ProductId Guid
            +TotalStock int
        }
        class ProductDeletedEvent {
            +ProductId Guid
            +SellerId Guid
        }
    }

    namespace Catalog_Internal {
        class Category {
            +Id Guid
            +ParentId Guid?
            +Name string
            +Create(name, parentId) Category
        }
        class Product {
            +Id Guid
            +SellerId Guid
            +CategoryId Guid
            +Name string
            +Description string
            +Price decimal
            +ImageUrl string?
            +ImageUrls List~string~
            +IsHidden bool
            +Create(...) Product
            +Update(...) void
            +SetHidden(hidden) void
            +SyncTotalStock(totalStock) void
            +MarkDeleted() void
        }
        class ProductVariant {
            +Id Guid
            +ProductId Guid
            +Sku string?
            +Price decimal
            +Stock int
            +Attributes Dictionary~string,string~
            +SortOrder int
            +Create(...) ProductVariant
            +Update(...) void
        }
        class CategoryNode {
            -_children List~ICategoryNode~
            +Id Guid
            +ParentId Guid?
            +Name string
            +Add(child ICategoryNode) void
            +CategoryIds() IReadOnlyList~Guid~
            +Find(categoryId) CategoryNode?
            +BuildForest(categories, products) IReadOnlyList~CategoryNode~
        }
        class ProductLeaf {
            +ProductIds IReadOnlyList~Guid~
            +ProductCount int
        }
        class CatalogService {
            +ListAsync(query, scope, sellerId) Task~PageDto~ProductResponse~~
            +GetAsync(id, scope, sellerId) Task~ProductResponse~
            +CreateAsync(sellerId, req) Task~ProductResponse~
            +UpdateAsync(sellerId, id, req) Task~ProductResponse~
            +CategoryTreeAsync() Task~IReadOnlyList~CategoryResponse~~
        }
    }

    namespace Inventory_Contracts {
        class IInventoryService {
            <<interface>>
            +TryReserveAsync(lines) Task~bool~
            +ReleaseAsync(lines) Task
        }
        class IStockReader {
            <<interface>>
            +GetStockAsync(productIds) Task~IReadOnlyDictionary~Guid,int~~
        }
    }

    namespace Inventory_Internal {
        class StockItem {
            +ProductId Guid
            +Quantity int
            +Create(productId, quantity) StockItem
            +Set(quantity) void
        }
        class StockService {
            +TryReserveAsync(lines) Task~bool~
            +ReleaseAsync(lines) Task
            +GetStockAsync(productIds) Task~IReadOnlyDictionary~Guid,int~~
            +SetStockAsync(productId, quantity) Task
        }
        class ProductStockHandlers {
            +HandleAsync(ProductCreatedEvent) Task
            +HandleAsync(ProductStockSyncedEvent) Task
            +HandleAsync(ProductDeletedEvent) Task
        }
    }

    ICategoryNode <|.. CategoryNode
    ICategoryNode <|.. ProductLeaf
    CategoryNode o-- "*" ICategoryNode : children

    Category "1" <-- "*" Product : CategoryId
    Product "1" <-- "*" ProductVariant : ProductId (CASCADE)
    CatalogService ..|> ICatalogService
    CatalogService ..> CategoryNode : uses Composite
    CatalogService ..> IStockReader : reads stock
    CatalogService ..> Product
    CatalogService ..> ProductVariant

    Product ..> ProductCreatedEvent : raises
    Product ..> ProductStockSyncedEvent : raises
    Product ..> ProductDeletedEvent : raises

    StockService ..|> IInventoryService
    StockService ..|> IStockReader
    StockService ..> StockItem
    ProductStockHandlers ..> ProductCreatedEvent : observes
    ProductStockHandlers ..> ProductStockSyncedEvent : observes
    ProductStockHandlers ..> ProductDeletedEvent : observes
    ProductStockHandlers ..> StockItem : updates
```

</details>

---

### 2.3. Design Pattern 1: Composite (Cây danh mục)

![Sơ đồ Composite Pattern — Cây danh mục sản phẩm](./images/part-b-composite-pattern.png)

- **File cài đặt:** [`CatalogContracts.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Contracts/CatalogContracts.cs#L19-L23) (`ICategoryNode`) và [`CategoryNode.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Composite/CategoryNode.cs).
- **Cấu trúc:**
  - **Component (`ICategoryNode`):** khai báo chung `ProductIds` và `ProductCount`.
  - **Leaf (`ProductLeaf`):** đại diện 1 sản phẩm (`ProductCount => 1`, `ProductIds => [productId]`).
  - **Composite (`CategoryNode`):** chứa `List<ICategoryNode>` gồm cả danh mục con (`CategoryNode`) lẫn sản phẩm (`ProductLeaf`). Lời gọi `ProductCount` (`_children.Sum(c => c.ProductCount)`) và `ProductIds` (`_children.SelectMany(c => c.ProductIds)`) tự duyệt đệ quy cả cây con.
- **Lý do dùng thật trong hệ thống:**
  1. Khi `GET /categories` trả cây danh mục, chỉ cần gọi `root.ProductCount` 1 lần là đếm được tổng sản phẩm của cả nhánh cha + tất cả nhánh con.
  2. Khi khách lọc `GET /products?categoryId=<Điện tử>`, `CatalogService` gọi `node.CategoryIds()` để gom ID của *Điện tử* cùng *Điện thoại*, *Laptop*... mà không cần viết truy vấn SQL CTE đệ quy phức tạp hoặc nhiều vòng lặp `if/else` theo độ sâu cố định.

```mermaid
flowchart TD
    Root["CategoryNode: Điện tử<br/>ProductCount = 7"]
    Phones["CategoryNode: Điện thoại<br/>ProductCount = 3"]
    Laptops["CategoryNode: Laptop<br/>ProductCount = 2"]
    P6["ProductLeaf: Tai nghe"]
    P7["ProductLeaf: Sạc dự phòng"]
    P1["ProductLeaf: Alpha 128GB"]
    P2["ProductLeaf: Beta 256GB"]
    P3["ProductLeaf: Gamma Mini"]
    P4["ProductLeaf: Văn phòng 14 inch"]
    P5["ProductLeaf: Gaming 15 inch"]

    Root --> Phones
    Root --> Laptops
    Root --> P6
    Root --> P7
    Phones --> P1
    Phones --> P2
    Phones --> P3
    Laptops --> P4
    Laptops --> P5
```

---

### 2.4. Design Pattern 2: Observer (EventBus giữa Catalog và Inventory) & Trừ kho Nguyên tử

![Sơ đồ Observer Pattern (EventBus) và Cơ chế Trừ kho Nguyên tử](./images/part-b-observer-atomic-stock.png)

- **File cài đặt:** [`Product.cs`](../backend/src/Ecommerce.Api/Modules/Catalog/Entities/Product.cs) (phát event qua `AggregateRoot.Raise`), `DomainEventInterceptor` (phát **sau khi** `SaveChangesAsync` commit thành công), và [`ProductStockHandlers.cs`](../backend/src/Ecommerce.Api/Modules/Inventory/Handlers/ProductStockHandlers.cs).
- **Lý do dùng & nguyên tắc không ghi đè tồn kho thật:** `Catalog` không sở hữu số lượng tồn kho (đã bỏ cột `ProductVariant.Stock` và sự kiện `ProductStockSyncedEvent`). Mọi thay đổi vòng đời chỉ tạo mới hoặc dọn dẹp (idempotent):
  - Tạo sản phẩm → `ProductCreatedEvent` (kèm `VariantStocks?`) → `CreateStockOnProductCreated` tạo dòng tồn kho ban đầu cho sản phẩm đơn hoặc từng biến thể.
  - Thêm biến thể mới vào sản phẩm cũ → `ProductVariantCreatedEvent` → `CreateStockOnProductVariantCreated` chỉ `INSERT` mới (tuyệt đối không ghi đè tồn kho biến thể đã có).
  - Gỡ biến thể (kể cả `variants: []`) → `ProductVariantDeletedEvent` → `RemoveStockOnProductVariantDeleted` dọn đúng dòng `stock_items` mồ côi.
  - Xóa sản phẩm → `ProductDeletedEvent` → `RemoveStockOnProductDeleted` dọn toàn bộ `stock_items` của sản phẩm và mọi biến thể.
  - Muốn chỉnh tồn kho của sản phẩm/biến thể đã tồn tại, Seller sở hữu sản phẩm gọi tường minh `PUT /products/{id}/stock` (`{ quantity, variantId? }`) hoặc `PUT /products/{id}/stock/batch`.

```mermaid
sequenceDiagram
    actor Seller
    participant Ctrl as SellerProductsController
    participant Cat as CatalogService
    participant DB as AppDbContext + Interceptor
    participant Bus as InMemoryEventBus
    participant Inv as ProductStockHandlers (Inventory)

    Seller->>Ctrl: POST /seller/products (kèm Variants & Stock)
    Ctrl->>Cat: CreateAsync(sellerId, request)
    Cat->>Cat: Product.Create() -> Raise(ProductCreatedEvent)
    Cat->>DB: SaveChangesAsync() (lưu products + product_variants)
    DB-->>DB: Commit transaction thành công
    DB->>Bus: PublishAsync(ProductCreatedEvent)
    Bus->>Inv: HandleAsync(e) (scope DbContext riêng)
    Inv->>DB: INSERT INTO stock_items (idempotent)
    Ctrl-->>Seller: 200 OK (ProductResponse kèm stock & variants)
```

---

### 2.5. Kỹ thuật cốt lõi: Trừ kho nguyên tử theo `(ProductId, VariantId)` (Atomic Stock Deduction)

- **File cài đặt:** [`StockService.cs`](../backend/src/Ecommerce.Api/Modules/Inventory/Services/StockService.cs) và [`StockItemConfiguration.cs`](../backend/src/Ecommerce.Api/Modules/Inventory/Persistence/StockItemConfiguration.cs).
- **Bài toán:** Nếu dùng cách thông thường *"đọc `quantity` lên C# → kiểm tra `if (quantity >= n)` → trừ rồi `SaveChanges`"* (read-modify-write), khi 30 người mua đồng thời sản phẩm còn 10 cái, nhiều request cùng đọc thấy `10` và trừ thành công → **bán vượt tồn kho (oversell / tồn kho âm)**.
- **Cách giải quyết ở Phần B (4 lớp bảo vệ):**
  1. **Một câu `UPDATE` có điều kiện (`ExecuteUpdateAsync`):**
     ```sql
     UPDATE stock_items
     SET quantity = quantity - @n
     WHERE product_id = @pid AND variant_id = @vid AND quantity >= @n;
     ```
     Database tự khóa dòng nguyên tử (sản phẩm đơn dùng `variant_id = Guid.Empty`, biến thể dùng `variant_id = Variant.Id`); nếu `affected == 0` nghĩa là không đủ hàng.
  2. **Transaction cho nhiều mặt hàng:** Nếu một đơn có 2 dòng mà dòng thứ 2 hết hàng (`affected == 0`), toàn bộ transaction được **rollback** — dòng thứ 1 không bị trừ oan.
  3. **Gộp dòng & sắp xếp theo `(ProductId, VariantId)` (`Merge`):** Luôn khóa các dòng `stock_items` theo cùng một thứ tự tăng dần để **tránh deadlock** khi 2 đơn đặt ngược thứ tự sản phẩm/SKU.
  4. **Ràng buộc mức DB (`CHECK` constraint):** `ck_stock_items_quantity_non_negative` (`quantity >= 0`) làm chốt chặn cuối cùng.

### 2.7. Tuân thủ nguyên tắc OOP & SOLID

| Nguyên tắc | Cách áp dụng cụ thể trong code Phần B |
| :--- | :--- |
| **Encapsulation (Đóng gói)** | Mọi entity (`Product`, `ProductVariant`, `Category`, `StockItem`, `OrderLine`) dùng `private set`, factory method `Create(...)` và guard kiểm tra invariant (`price > 0`, `quantity >= 0`, `name` khác rỗng). `ProductVariantDto.FormatLabel()` đóng gói cách hiển thị nhãn biến thể (*Tell, Don't Ask*). |
| **S — Single Responsibility** | `Catalog` chỉ giữ metadata/giá sản phẩm; `Inventory` là nguồn sự thật duy nhất về tồn kho. Tách riêng `ProductVariantValidator`, `ProductImageValidator` (magic bytes + URL), `LocalProductImageStorage` (lưu/xóa file) khỏi `CatalogService` và `SellerProductsController`. FE tách `_variant-matrix.ts`, `_use-product-images.ts`, `_use-product-variants.ts`, `_product-images-field.tsx`, `_product-variants-field.tsx`. |
| **O — Open/Closed** | Thêm định dạng ảnh mới chỉ thêm 1 dòng quy tắc vào `ProductImageValidator.FormatRules`; đổi nơi lưu ảnh sang S3/GCS chỉ thêm class mới cài `IProductImageStorage` không sửa Controller/Service; thêm tầng danh mục mới không sửa `CatalogService` nhờ `ICategoryNode`. |
| **L — Liskov Substitution** | `CategoryNode` và `ProductLeaf` thay thế hoàn toàn nhau qua `ICategoryNode`; `StockService` thay thế `TestInventoryService` qua `IInventoryService`. |
| **I — Interface Segregation** | Tách `IStockReader` (chỉ đọc cho Catalog) khỏi `IInventoryService` (ghi/trừ/hoàn kho cho Ordering); tách `IProductImageValidator` khỏi `IProductImageStorage`. |
| **D — Dependency Inversion** | `CatalogService` và `SellerProductsController` phụ thuộc vào abstraction (`IStockReader`, `IProductVariantValidator`, `IProductImageValidator`, `IProductImageStorage`), đăng ký DI trong `CatalogModule` & `InventoryModule`; ranh giới module kiểm chứng bằng `NetArchTest`. |

```mermaid
sequenceDiagram
    participant C1 as Khách 1 (mua 1)
    participant C2 as Khách 2..30 (mua 1)
    participant Svc as StockService.TryReserveAsync
    participant DB as PostgreSQL (stock_items, qty = 10)

    par 30 request đồng thời
        C1->>Svc: TryReserveAsync([Product X, 1])
        C2->>Svc: TryReserveAsync([Product X, 1])
    end

    Svc->>Svc: Merge() gộp trùng + OrderBy(ProductId) tránh deadlock
    Svc->>DB: BEGIN TRANSACTION
    Svc->>DB: UPDATE stock_items SET quantity = quantity - 1<br/>WHERE product_id = X AND quantity >= 1
    Note over DB: PostgreSQL khóa dòng tuần tự:<br/>Đúng 10 request trả affected = 1 (qty về 0)<br/>20 request còn lại trả affected = 0
    DB-->>Svc: affected = 1 (COMMIT -> true) / affected = 0 (ROLLBACK -> false)
```

---

### 2.6. Luồng Ma trận 2 nhóm tùy chọn → Bảng SKU (Seller ↔ Customer)

```mermaid
flowchart LR
    subgraph Seller ["Seller (/seller/products)"]
        G1["Tùy chọn 1: Size<br/>Giá trị: M, L"]
        G2["Tùy chọn 2: Màu<br/>Giá trị: Đen, Đỏ"]
        Cart["Tích Descartes tự động<br/>(Tối đa 2 nhóm × 10 giá trị)"]
        Tbl["Bảng 4 SKU:<br/>M - Đen | M - Đỏ<br/>L - Đen | L - Đỏ<br/>(Giá, Tồn kho, Mã SKU)<br/>+ Nút Áp dụng cho tất cả"]
        G1 --> Cart
        G2 --> Cart
        Cart --> Tbl
    end

    subgraph BE ["Backend (CatalogService)"]
        Val["Validate:<br/>≤ 2 nhóm, ≤ 10 giá trị/nhóm<br/>Giá bỏ trống -> kế thừa giá gốc<br/>Không trùng tổ hợp"]
        Sync["Lưu product_variants<br/>+ Sync tổng tồn kho sang Inventory"]
        Val --> Sync
    end

    subgraph Cust ["Customer (/products/[id])"]
        Pick["Chọn riêng từng nhóm:<br/>Size: [M] [L]<br/>Màu: [Đen] [Đỏ]"]
        Resolve["Khớp đúng 1 SKU:<br/>Cập nhật Giá, Tồn kho, Mã SKU"]
        Act["Nếu chưa chọn đủ -> Cảnh báo<br/>Nếu SKU hết hàng -> Khóa & làm mờ nút mua<br/>Nếu còn hàng -> Cho phép mua"]
        Pick --> Resolve --> Act
    end

    Tbl --> Val
    Sync --> Pick
```

---

## 3. Cẩm nang Trình bày & Vấn đáp với Giảng viên (Viva Guide)

### 3.1. Bài giới thiệu ngắn trong 1 phút (dùng lúc mở đầu thuyết trình)

> *"Em phụ trách phần B gồm hai module **Catalog** (sản phẩm, biến thể SKU, danh mục, upload ảnh) và **Inventory** (tồn kho), cùng toàn bộ giao diện **Trang chủ**, **Chi tiết sản phẩm**, **Quản lý sản phẩm của Seller** và **Quản lý đơn hàng của Seller**.
> Về thiết kế, em áp dụng **Composite Pattern** để xây dựng cây danh mục đa cấp, giúp đếm sản phẩm và lọc sản phẩm của cả danh mục con chỉ bằng một lời gọi đệ quy. Giữa Catalog và Inventory giao tiếp lỏng lẻo qua **Observer Pattern** (`EventBus`), đảm bảo quy tắc ranh giới module được kiểm soát tự động bằng NetArchTest.
> Ở nghiệp vụ tồn kho, em xử lý bài toán tranh chấp mua hàng đồng thời bằng **trừ kho nguyên tử** (`UPDATE ... WHERE quantity >= n` qua `ExecuteUpdateAsync`) trong transaction, kết hợp sắp xếp khóa theo `ProductId` tránh deadlock và ràng buộc `CHECK >= 0` ở PostgreSQL — đã viết test chạy trên SQLite thật với 30 người mua đồng thời không bao giờ âm kho.
> Ngoài ra, sản phẩm hỗ trợ upload nhiều ảnh và thiết lập **tối đa 2 nhóm tùy chọn** tự động sinh bảng SKU (có giá, tồn kho, mã SKU riêng), bắt buộc khách chọn đầy đủ và tự làm mờ nút mua khi hết hàng."*

### 3.2. Ma trận phân quyền (RBAC) phần B đảm nhiệm

| Vai trò | Quyền được phép | Chặn ở đâu? |
| :--- | :--- | :--- |
| **Khách (ẩn danh) & Customer** | Xem danh sách/tìm kiếm/lọc danh mục sản phẩm không bị ẩn, xem chi tiết, chọn biến thể & mua hàng (chỉ `Customer` được mua). | FE ẩn menu Seller/Admin + `useRequireRole`; BE chặn `[Authorize(Roles = ...)]` (401/403). |
| **Seller** | Tạo/sửa/xóa sản phẩm, upload ảnh, chỉnh tồn kho của **chính mình** (`SellerId` lấy từ JWT `ICurrentUser`, không tin client gửi); xem & chuyển trạng thái đơn hàng có sản phẩm của shop ở `/seller/orders`. | BE kiểm `product.SellerId != me.Id` → trả **404** (không lộ sự tồn tại sản phẩm của seller khác). Đơn nhiều seller bị BE chặn **403**, FE hiện dialog thông báo. |
| **Admin** | Xem mọi sản phẩm (gồm cả sản phẩm ẩn), ẩn/hiện/xóa sản phẩm vi phạm, chỉnh tồn kho mọi sản phẩm, tạo/xóa danh mục (chặn xóa khi còn con/sản phẩm → `409`). | BE kiểm `[Authorize(Roles = Roles.Admin)]`. |

### 3.3. Bộ câu hỏi vấn đáp thường gặp của thầy & Cách trả lời ghi điểm

1. **Hỏi: Tại sao em dùng Composite Pattern ở Catalog? Nếu không dùng thì sao?**
   - *Trả lời:* Danh mục có cấu trúc phân cấp cha–con nhiều tầng (vd: *Điện tử → Điện thoại / Laptop*). Nếu không dùng Composite, mỗi khi cần đếm sản phẩm hoặc lọc sản phẩm theo danh mục cha, code phải viết nhiều vòng lặp kiểm tra cấp độ hoặc truy vấn SQL đệ quy lặp lại nhiều nơi. Với `ICategoryNode` (`CategoryNode` + `ProductLeaf`), cả nút cha lẫn lá đều có chung giao diện `ProductCount`/`ProductIds` — chỉ cần 1 lời gọi đệ quy là thống kê và gom toàn bộ nhánh con, mở rộng thêm tầng danh mục mới không cần sửa code gọi.

2. **Hỏi: Làm sao đảm bảo không bị bán âm kho khi nhiều khách cùng bấm mua 1 sản phẩm?**
   - *Trả lời:* Không đọc tồn kho ra C# rồi mới trừ. Em dùng câu `UPDATE stock_items SET quantity = quantity - @n WHERE product_id = @id AND quantity >= @n` qua EF Core `ExecuteUpdateAsync` trong 1 transaction. Nếu bất kỳ dòng nào trả về `0` dòng bị ảnh hưởng, transaction rollback toàn bộ. Ngoài ra em gộp các dòng trùng và `OrderBy(ProductId)` để mọi giao dịch khóa dòng theo cùng thứ tự (tránh deadlock), và đặt thêm `CHECK (quantity >= 0)` ở DB. Có test `Concurrent_buyers_can_never_oversell` trong [`StockServiceTests.cs`](../backend/tests/Ecommerce.Tests/Unit/StockServiceTests.cs#L104-L115) chạy 30 luồng mua song song trên SQLite thật.

3. **Hỏi: Tại sao trong `StockServiceTests` lại dùng SQLite mà không dùng EF InMemory như `CatalogTests`?**
   - *Trả lời:* Vì EF Core InMemory provider **không hỗ trợ `ExecuteUpdateAsync` và transaction thật**, cũng không kiểm tra `CHECK` constraint của DB. Dùng file SQLite tạm với nhiều kết nối song song (`Pooling=False`) cho phép test chạy đúng nhánh SQL quan hệ thật mà vẫn không cần cài PostgreSQL trong CI.

4. **Hỏi: Catalog và Inventory là hai module riêng, làm sao khi tạo/sửa/xóa sản phẩm thì tồn kho tự đồng bộ mà không vi phạm ranh giới module và không ghi đè hàng đã bán?**
   - *Trả lời:* Em dùng **Observer Pattern** qua `InMemoryEventBus` kết hợp nguyên tắc **Single Source of Truth**. `ProductVariant` không lưu cột `Stock`; toàn bộ tồn kho (sản phẩm đơn lẫn biến thể) chỉ nằm duy nhất trong `stock_items` với khóa kép `(product_id, variant_id)`. Khi tạo mới hoặc thêm/xóa biến thể, `Product` phát `ProductCreatedEvent`, `ProductVariantCreatedEvent`, `ProductVariantDeletedEvent`, `ProductDeletedEvent` sau khi DB commit thành công (`DomainEventInterceptor`). Handler bên Inventory chỉ `INSERT` biến thể mới hoặc `DELETE` biến thể đã gỡ (tuyệt đối không ghi đè tồn kho biến thể cũ khi seller chỉ sửa tên/giá). Muốn chỉnh tồn kho, seller gọi tường minh `PUT /products/{id}/stock` kèm `variantId`. Test `ModuleBoundaryTests` (NetArchTest) xác nhận 0 vi phạm phụ thuộc chéo.

5. **Hỏi: Tại sao khi Seller A cố sửa/xóa sản phẩm của Seller B, API trả về `404` thay vì `403`?**
   - *Trả lời:* Để tránh lộ thông tin sự tồn tại (ID enumeration) của sản phẩm thuộc shop khác. `SellerId` luôn được lấy từ JWT claims qua `ICurrentUser`, tuyệt đối không tin dữ liệu client gửi lên.

6. **Hỏi: Tại sao thiết kế luồng biến thể là tối đa 2 nhóm tùy chọn rồi tự sinh bảng SKU?**
   - *Trả lời:* Đây là mô hình chuẩn của các sàn TMĐT (Shopee/Lazada): Seller không phải nhập tay lại tên thuộc tính cho từng dòng mà chỉ khai báo tối đa 2 chiều (vd *Size* × *Màu*, tối đa 10 giá trị/nhóm → tối đa 100 SKU), hệ thống tự tính tích Descartes và giữ lại giá trị đã nhập. Dòng nào bỏ trống giá sẽ kế thừa giá gốc của sản phẩm (`decimal? Price` fallback `r.Price` ở BE). Phía Customer chọn riêng từng chiều thuộc tính để tra đúng 1 SKU có giá, tồn kho sống từ `Inventory` và mã SKU riêng; khi checkout `CheckoutFacade` lấy đúng giá biến thể và trừ/hoàn kho nguyên tử đúng `VariantId`.

7. **Hỏi: Ảnh upload được lưu ở đâu và tránh lỗi bảo mật thế nào?**
   - *Trả lời:* Endpoint `POST /seller/products/images` yêu cầu quyền `Seller`, ủy quyền cho `IProductImageValidator` kiểm tra chữ ký nhị phân thật (**magic bytes** JPEG/PNG/WebP/GIF khớp đuôi tệp — chặn giả mạo `Content-Type`), dung lượng ≤ 5MB và tối đa 10 file/lượt. Tên file gốc từ client **không bao giờ dùng** mà đổi thành `{Guid:N}{ext}`, lưu vào thư mục cấu hình `Uploads:Root` (tạo thư mục lười khi có upload, không gọi `Directory.CreateDirectory` lúc khởi động `Program.cs`), và phục vụ qua `ProductUploadsController`. `ImageUrls` chỉ chấp nhận `/uploads/products/<hex32>.<ext>` hoặc `https://`. Khi gỡ ảnh hoặc xóa sản phẩm, `IProductImageStorage` tự động xóa file mồ côi trên đĩa.

8. **Hỏi: Phân quyền ở Frontend có đủ an toàn không?**
   - *Trả lời:* Không. `useRequireRole` và ẩn nút trên Header chỉ phục vụ trải nghiệm UX. Mọi API đều kiểm tra quyền thật ở Backend bằng `[Authorize(Roles = ...)]` và lọc dữ liệu theo `ICurrentUser.Id` (`SellerId`).

### 3.4. Kịch bản Demo 3 phút (gợi ý trình tự trình chiếu)
1. **Trang chủ (`/`):** gõ từ khóa tìm kiếm, chọn danh mục cha *Điện tử* (cho thầy thấy sản phẩm của cả *Điện thoại* và *Laptop* đều hiện — minh họa **Composite**), xem URL đồng bộ bộ lọc.
2. **Đăng nhập Seller (`seller@shop.local` / `Seller@123456`) → `/seller/products`:**
   - Bấm **Thêm sản phẩm** → thử bấm **Lưu** khi để trống để hiện lỗi bắt buộc tên, **mô tả**, giá, danh mục.
   - Nhập thông tin, **upload nhiều ảnh** cùng lúc, đổi **Ảnh chính**.
   - Thêm **2 nhóm tùy chọn**: `Size` (`M, L`) và `Màu` (`Đen, Đỏ`) → chỉ cho thầy thấy bảng tự sinh **4 dòng SKU** → dùng **"Áp dụng cho tất cả"** → cho 1 dòng hết hàng (`stock = 0`) → **Lưu**.
   - **Hover & click trực tiếp vào hàng sản phẩm** để mở lại hộp thoại sửa.
3. **Chi tiết sản phẩm (`/products/{id}`):**
   - Xem **gallery nhiều ảnh** (bấm đổi thumbnail).
   - Bấm **Mua ngay** khi chưa chọn đủ tùy chọn → hiện cảnh báo bắt buộc.
   - Chọn tổ hợp **hết hàng** → giá đổi theo SKU, chip chuyển **Hết hàng**, nút mua tự **khóa & làm mờ**.
   - Chọn tổ hợp **còn hàng** → giá đổi (hoặc kế thừa giá gốc), hiện **Mã SKU**, nút mua sáng lại.
4. **Đơn hàng của shop (`/seller/orders`):** xem danh sách đơn, mở **Chi tiết** xem địa chỉ & mặt hàng shop, chuyển trạng thái đơn COD `Chờ xử lý → Đã xác nhận → Đang giao → Đã giao`; chỉ cho thầy thấy đơn Momo chưa thanh toán hiện *Chờ thanh toán*.
5. **Chứng minh bằng Test:** chạy `dotnet test` (**145/145 passed**, nổi bật `CatalogTests`, `StockServiceTests` 30 buyer đơn & 20 buyer biến thể song song, `OrderingPaymentTests` checkout biến thể, `IdentityTests` xóa cookie khi refresh hỏng, `ModuleBoundaryTests`, `DatabaseNamingTests`).

---

## 4. Bằng chứng Kiểm thử đã chạy

| Bộ kiểm thử | Lệnh chạy | Kết quả |
| :--- | :--- | :--- |
| Backend Unit + Integration + Architecture | `dotnet test backend/tests/Ecommerce.Tests/Ecommerce.Tests.csproj` | **145/145 passed** |
| Frontend ESLint & TypeScript | `npm --prefix frontend run lint` & `tsc --noEmit` | **0 errors** |
| Frontend Production Build | `npm --prefix frontend run build` | **Passed** |
| E2E Catalog & Seller Products (row-click edit, required description, RBAC) | `node frontend/e2e/catalog.mjs` | **34/34 passed** |
| E2E Admin Users (`DataTable` regression check) | `node frontend/e2e/admin-users.mjs` | **38/38 passed** |
| E2E Seller Orders (`/seller/orders`, modal chi tiết, chuyển trạng thái COD, Momo chờ thanh toán, RBAC) | Playwright E2E | **14/14 passed** |
| E2E Upload nhiều ảnh thật (`JPG`/`PNG`/tên tiếng Việt) & Gallery | Playwright E2E | **11/11 passed** |
| E2E Ma trận 2 nhóm tùy chọn → 4 SKU, Áp dụng cho tất cả, làm mờ nút hết hàng | Playwright E2E | **11/11 passed** |
