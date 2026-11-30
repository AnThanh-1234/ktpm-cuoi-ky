# Review Cart và Promotion

## Kiến trúc 4+1

| Góc nhìn | Thiết kế |
| --- | --- |
| Logical | Một Cart thuộc một Customer, chứa tối đa một dòng cho mỗi sản phẩm. Promotion chọn Strategy giảm theo số tiền cố định hoặc phần trăm rồi xếp chuỗi Decorator trên giá gốc. |
| Development | Cart và Promotion nằm trong module riêng, đăng ký qua DI sẵn có. Cart gọi `ICatalogService`, `IStockReader`, `ICurrentUser` qua Contracts. Cart UI dùng `apiClient`, SWR và schema sinh từ OpenAPI. |
| Process | Thêm/sửa kiểm tra sản phẩm và tồn trước khi lưu. `Version` của Cart bảo vệ các lượt ghi cạnh tranh. Đọc lại giỏ khi gặp `409`. Checkout gọi Promotion với subtotal và phí ship đã tính. |
| Physical | Next.js gọi ASP.NET Core qua HTTP. Cart lưu trong `carts` và `cart_items` qua PostgreSQL dùng chung. Rules Promotion được cung cấp qua cấu hình. |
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
- `CartPersistenceTests` dùng SQLite để kiểm tra ghi chồng bằng hai context và lưu/xóa dòng thực tế. `PromotionServiceTests` kiểm tra binding cấu hình qua DI, voucher không hợp lệ và kết hợp decorator.
- Kịch bản demo Cart dùng một database PostgreSQL đã áp `AddCart`, một sản phẩm có tồn, hai tài khoản Customer và route `/cart`. Thêm sản phẩm qua `POST /cart/items`, mở giỏ, thử sửa vượt tồn, giảm và xóa. Thử lại với tài khoản thứ hai để kiểm tra giỏ độc lập.
- Kịch bản Promotion có thể kiểm tra qua `IPromotionService` trong test. Bản demo checkout COD cần `IShippingService` hoạt động. VoucherInput xem trước cần quote trước khi có đơn và hợp đồng trả kết quả cho frontend. Catalog UI cần chủ module nối nút thêm vào giỏ.
