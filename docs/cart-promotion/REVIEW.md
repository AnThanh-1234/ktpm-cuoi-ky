# Review Cart và Promotion

## Kiến trúc 4+1

| Góc nhìn | Thiết kế |
| --- | --- |
| Logical | Một Cart thuộc một Customer, chứa tối đa một dòng cho mỗi sản phẩm. Promotion chọn Strategy giảm theo số tiền cố định hoặc phần trăm rồi xếp chuỗi Decorator trên giá gốc. |
| Development | Cart và Promotion nằm trong module riêng, đăng ký qua DI sẵn có. Cart gọi `ICatalogService`, `IStockReader`, `ICurrentUser` qua Contracts. Cart UI dùng `apiClient`, SWR và schema sinh từ OpenAPI. |
| Process | Thêm/sửa kiểm tra sản phẩm và tồn trước khi lưu. `Version` của Cart bảo vệ các lượt ghi cạnh tranh. Đọc lại giỏ khi gặp `409`. Checkout gọi Promotion với subtotal và phí ship đã tính. |
| Physical | Next.js gọi ASP.NET Core qua HTTP. Cart lưu trong `carts` và `cart_items` qua PostgreSQL dùng chung. Voucher và FreeShip lưu trong `promotion_vouchers` và được quản lý qua Admin API. |
| Scenario | Khách tải giỏ, cập nhật số lượng và xóa dòng. Khi lượng cuối vượt tồn, Cart trả `MSE10001`. Giảm tiền hàng và phí ship được tính độc lập trong cùng kết quả Promotion. |

```mermaid
flowchart LR
    UI[CartPage] --> API[CartController]
    API --> Current[ICurrentUser]
    API --> Cart[CartService]
    Cart --> Catalog[ICatalogService]
    Cart --> Stock[IStockReader]
    Cart --> Db[(carts và cart_items)]
    Checkout[CheckoutFacade] --> Shipping[IShippingService]
    Checkout --> Promotion[IPromotionService]
    Promotion --> Strategy[Fixed hoặc Percentage]
    Promotion --> Base[Giá gốc]
    Base --> Voucher[VoucherDecorator]
    Voucher --> FreeShip[FreeShipDecorator nếu hợp lệ]
```

Strategy chọn công thức giảm tiền hàng của voucher. VoucherDecorator áp số tiền đã chặn theo subtotal. FreeShipDecorator có thể áp tiếp phí ship do caller cung cấp. Giảm giá của từng bước được xác định từ hiệu trước và sau bước đó. Tổng sau giảm không âm với các đầu vào hợp lệ.

## Phạm vi kiểm thử và demo

- `CartContractTests` kiểm tra binding và lỗi `422` của DTO. `CartApiTests` đi qua auth và API thật với database test, gồm tải, thêm dồn, hết hàng, đổi giá, sửa, xóa, sản phẩm ẩn và tách giỏ giữa hai Customer.
- `CartPersistenceTests` dùng SQLite để kiểm tra ghi chồng bằng hai context và lưu/xóa dòng thực tế. `PromotionServiceTests` lưu voucher mẫu vào EF InMemory qua `AppDbContext`, rồi kiểm tra service đọc voucher từ database, từ chối mã sai và kết hợp decorator. `PromotionApiTests` kiểm tra Admin CRUD và đối chiếu enum chuỗi trong JSON thực tế với OpenAPI. Các lượt test này dùng database kiểm thử.
- Kịch bản demo Cart dùng một database PostgreSQL đã áp `AddCart`, một sản phẩm có tồn, hai tài khoản Customer và route `/cart`. Thêm sản phẩm qua `POST /cart/items`, mở giỏ, thử sửa vượt tồn, giảm và xóa. Thử lại với tài khoản thứ hai để kiểm tra giỏ độc lập.
- Kịch bản Promotion đi qua Admin CRUD, thêm sản phẩm vào giỏ rồi gọi `POST /promotions/apply`. D có thể dùng endpoint xem trước ở giao diện checkout và truyền mã vào `POST /orders/checkout` để tính giá cuối. Demo checkout COD cần `IShippingService` hoạt động. Catalog UI cần chủ module nối nút thêm vào giỏ.

## Đối chiếu review PR #8 (đã xử lý đồng bộ với PR #7 và PR #9)

- `Seed:PromotionVouchers` đã bật `true` trong `appsettings.Development.json` để có sẵn mã demo `DEMO10` và `DEMOSHIP`.
- `PromotionPreviewService` đã tiêm trực tiếp `IShippingService` (sau khi PR #9 merge).
- `Cart` đã bổ sung `VariantId` xuyên suốt (`cart_items` khóa chính `(customer_id, product_id, variant_id)`, `CartService`, `CartController`, `CartItemDto`, FE giỏ hàng) để khớp hoàn toàn với PR #7 và `CheckoutFacade`.
- FE giỏ hàng đã chuyển về cấu trúc chung của nhóm trong `frontend/src/app/[locale]/(main)/cart/` (`index.ts`, `page.tsx`, `_use-cart.ts`, `_styles.ts`, `_interface.ts`, `_cart-item-row.tsx`) dùng `apiClient` + `Lang`; đã gỡ `openapi.d.ts` khỏi git và thêm lại vào `frontend/.gitignore`.
- Migration của Cart & Promotion đã gộp thành `AddCartAndPromotionVouchers` nối tiếp trên `AppDbContextModelSnapshot.cs` mới nhất (sau PR #7, PR #9, PR #10).
- **Giới hạn đã ghi nhận của Voucher:** bản hiện tại chưa hỗ trợ giới hạn tổng lượt dùng (quota), giới hạn mỗi khách một lần và ngày bắt đầu hiệu lực (`StartsAt`).
