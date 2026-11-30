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

## Đối chiếu PR #8 và điểm cần phối hợp

- Review dựa trên `8a0d47a`. Tại commit đó, voucher đọc từ `Promotion:Vouchers`. Các thay đổi CRUD, `POST /promotions/apply` và migration `AddPromotionVouchers` hiện có ở working tree. `CheckoutFacade` của D đã gọi `IPromotionService` từ trước. Phần C cung cấp implementation và hợp đồng kết quả.
- `PromotionResult` nhận subtotal, phí ship và hai khoản giảm qua constructor. Từng khoản giảm bị kiểm tra theo khoản gốc của nó. `OriginalPrice`, `TotalDiscount` và `FinalPrice` luôn được xác định trong kết quả hợp lệ. Voucher có mức đơn tối thiểu, hết hạn và trạng thái bật/tắt. Hẹn ngày bắt đầu và quota toàn hệ thống/theo khách thuộc phạm vi chưa hỗ trợ.
- Cart giữ `src/features/cart` để tách UI, hook SWR theo Customer và API client khỏi route Next.js. Feature dùng thư viện và shared `apiClient` mà repo đã có. Route mỏng vẫn nằm trong App Router. Giữ xử lý `PostgresException` cho lỗi unique key trong Cart; test SQLite xác minh xung đột qua concurrency token, chưa kiểm chứng nhánh SQLSTATE PostgreSQL trong môi trường này.
- `openapi.d.ts` đang được theo dõi trong PR #8 vì Cart import trực tiếp kiểu response/request để build offline. Quy tắc ở PR #3 trì hoãn artifact đến lúc tích hợp, còn quy trình sinh chung sau khi nhiều PR merge vẫn cần chốt. Đề xuất chỉ sinh lại một lần từ OpenAPI của nhánh tích hợp đã có đủ các module, kiểm tra `npm run build` và giao một người phụ trách cập nhật file sinh mỗi đợt. Thay đổi cách lưu file cần kế hoạch build offline trước khi đổi `.gitignore`.
- PR #7 của B đang mở với biến thể và ảnh. Cart hiện dùng `ProductId` cho giỏ, và `StockLine`/`OrderLine` vẫn quy chiếu `ProductId`. Nếu biến thể chỉ để hiển thị, luồng hiện có có thể giữ khóa sản phẩm. Nếu bán theo SKU, B/C/D cần chốt contract đồng bộ cho Catalog, Inventory, Cart và Ordering trước khi thêm `VariantId`. Trang chi tiết sản phẩm thuộc B. Nút thêm có thể gọi `POST /cart/items` với `{ productId, quantity }` qua shared `apiClient` khi chọn cấp sản phẩm.
- Preview lấy giỏ từ phiên Customer, dùng giá hiện tại và quote từ Shipping service hoặc provider chính thức ở Mock. D gửi lại `voucherCode` ở checkout để server báo phí và tính lại, vì giỏ hoặc phí có thể thay đổi sau preview. E vẫn cần cung cấp `IShippingService` cho luồng đặt đơn thật.
- Migration C hiện có `AddCart` và `AddPromotionVouchers`. PR #7 có migration Catalog/Variant và thay snapshot chung. Sau khi trưởng nhóm chốt thứ tự merge, người tích hợp sau cần tạo migration từ snapshot mới theo quy ước dự án, rà soát SQL nâng cấp và thử trên PostgreSQL. Các điểm cần rà khi ghép nhánh gồm snapshot, `tien-do-full.md`, route, header và i18n.
