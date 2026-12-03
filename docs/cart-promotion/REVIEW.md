# Review Cart và Promotion

## Kiến trúc 4+1

| Góc nhìn | Thiết kế |
| --- | --- |
| Logical | Một Cart thuộc một Customer, chứa tối đa một dòng cho mỗi cặp sản phẩm và biến thể. Promotion chọn Strategy giảm theo số tiền cố định hoặc phần trăm rồi xếp chuỗi Decorator trên giá gốc. |
| Development | Cart và Promotion nằm trong module riêng, đăng ký qua DI sẵn có. Cart gọi `ICatalogService`, `IStockReader`, `ICurrentUser` qua Contracts. Cart và kho voucher dùng `apiClient`, `Lang` và DTO frontend theo hợp đồng HTTP. Schema OpenAPI có thể được sinh tại máy phát triển bằng `npm run gen-api`. |
| Process | Thêm/sửa kiểm tra sản phẩm và tồn trước khi lưu. `Version` của Cart bảo vệ các lượt ghi cạnh tranh. Đọc lại giỏ khi gặp `409`. Checkout gọi Promotion với subtotal và phí ship đã tính. |
| Physical | Cart lưu trong `carts` và `cart_items`. Admin quản lý quy tắc trong `promotion_vouchers`. Customer nhận mã vào `promotion_customer_vouchers` qua API riêng. |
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
- Kịch bản demo Cart dùng database PostgreSQL đã áp `AddCartAndPromotionVouchers`, một sản phẩm có tồn, hai tài khoản Customer và route `/cart`. Thêm sản phẩm từ chi tiết Catalog hoặc qua `POST /cart/items`, mở giỏ, thử sửa vượt tồn, giảm và xóa. Mở hai phiên rồi sửa giỏ ở một phiên để kiểm tra yêu cầu xác nhận lại.
- Kịch bản Promotion đi qua Admin CRUD, thêm sản phẩm vào giỏ rồi gọi `POST /promotions/apply`. Checkout truyền mã vào `POST /orders/checkout` để tính giá cuối. Sau khi áp `AddCustomerVouchers`, dùng `/vouchers` để nhận mã và tải lại trang để kiểm tra ví lưu bền vững.
- Test API Customer Wallet qua MVC, role Customer và EF InMemory kiểm tra nhận, nhận lại, danh sách riêng tư, mã thiếu/tắt/hết hạn và xóa mã đã có người nhận. Test cũng kiểm tra cách trả trạng thái của claim đã dùng.
- Chạy `node e2e/cart-vouchers.mjs` từ thư mục `frontend` khi Next.js production build và backend Development dùng database test đang chạy. Test đăng ký Customer/Seller riêng và đăng nhập qua form thật để nhận cookie HttpOnly. Kiểm tra guest redirect, Cart theo SKU, chặn checkout một phần, preview yêu cầu claim, và hai tài khoản có Wallet riêng.
- Chạy `node e2e/voucher-wallet-live.mjs` khi Next.js và backend Development dùng PostgreSQL test đã áp migration. Test tạo dữ liệu riêng, gửi tám request claim đồng thời, kiểm tra một bản ghi và thử nhận voucher qua trình duyệt tiếng Việt ở 390 px. Cấu hình URL và browser dùng chung với [frontend E2E](../../frontend/e2e/README.md).
- Đã áp `AddCartAndPromotionVouchers`, tạo một voucher, rồi nâng lên `AddCustomerVouchers` trên PostgreSQL thử nghiệm UTF-8. Voucher cũ vẫn đọc được qua Admin API và EF xác nhận snapshot khớp.
- Smoke test HTTP trên PostgreSQL thật xác nhận Cart cộng dồn, preview DEMO10, tạo đơn COD, đọc lại đơn và dọn giỏ trong luồng tuần tự. Kiểm thử này chưa bao phủ checkout khi giỏ bị đổi đồng thời hoặc vòng đời voucher đã nhận trong đơn.
- Review PR #15 kiểm tra Wallet ở 320, 360, 390, 430, 768 và 1280 px. Header cho phép xuống dòng ở mọi trạng thái đăng nhập, giới hạn chiều rộng nhóm thao tác và giữ bộ chọn ngôn ngữ. Header nhánh này không chứa ô tìm kiếm. Bộ lọc tìm kiếm Catalog nằm trên trang chủ.
- `CustomerVoucherCheckoutTests` chạy mặc định với SQLite. Đặt `CART_PROMOTION_TEST_POSTGRES` trỏ tới PostgreSQL test đã áp migration, tên bắt đầu bằng `ecommerce_cart_pr15_test`, để kiểm tra rollback và tám lần gọi consume đồng thời. Đây là test contract Promotion. Điểm gọi trong Checkout vẫn cần Developer D.

## Đối chiếu review PR #8 (đã xử lý đồng bộ với PR #7 và PR #9)

- `Seed:PromotionVouchers` đã bật `true` trong `appsettings.Development.json` để có sẵn mã demo `DEMO10` và `DEMOSHIP`.
- `PromotionPreviewService` đã tiêm trực tiếp `IShippingService` (sau khi PR #9 merge).
- `Cart` đã bổ sung `VariantId` xuyên suốt (`cart_items` khóa chính `(customer_id, product_id, variant_id)`, `CartService`, `CartController`, `CartItemDto`, FE giỏ hàng) để khớp hoàn toàn với PR #7 và `CheckoutFacade`.
- FE giỏ hàng đã chuyển về cấu trúc chung của nhóm trong `frontend/src/app/[locale]/(main)/cart/` (`index.ts`, `page.tsx`, `_use-cart.ts`, `_styles.ts`, `_interface.ts`, `_cart-item-row.tsx`) dùng `apiClient` + `Lang`; đã gỡ `openapi.d.ts` khỏi git và thêm lại vào `frontend/.gitignore`.
- Migration của Cart & Promotion đã gộp thành `AddCartAndPromotionVouchers` nối tiếp trên `AppDbContextModelSnapshot.cs` mới nhất (sau PR #7, PR #9, PR #10).
- **Giới hạn đã ghi nhận của Voucher:** bản hiện tại chưa hỗ trợ giới hạn tổng lượt dùng (quota), giới hạn mỗi khách một lần và ngày bắt đầu hiệu lực (`StartsAt`).
