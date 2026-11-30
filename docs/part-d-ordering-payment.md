# Hướng dẫn phần D: Ordering và Payment

Tài liệu ôn vấn đáp chi tiết: [part-d-viva-guide.md](./part-d-viva-guide.md).

Phần D hiện gồm backend Ordering/Payment, trang Customer checkout/danh sách/chi tiết đơn và test nghiệp vụ.
Thiết kế giữ các module riêng: Ordering gọi các module khác qua `Contracts/`, Payment không truy cập entity
Ordering mà gọi `IOrderPaymentService`.

## Nghiệp vụ

1. Customer đã đăng nhập gửi địa chỉ, phương thức `cod` hoặc `momo`, và voucher tùy chọn.
2. `CheckoutFacade` kiểm tra giỏ, đọc lại sản phẩm hiện hành, lấy phí ship và mức giảm giá.
3. Facade yêu cầu Inventory giữ tồn kho nguyên tử, lưu đơn + các dòng sản phẩm (snapshot tên/giá/SellerId),
   tạo yêu cầu thanh toán rồi xóa giỏ.
4. Đơn COD bắt đầu ở `Pending` và có thể được xác nhận. Đơn Momo phải nhận callback thanh toán thành công
   để chuyển `Pending → Paid` trước khi xác nhận. Nếu tổng tiền bằng 0, checkout bỏ qua provider và tự đánh
   dấu `Paid` với reference `NO_PAYMENT_REQUIRED`.
5. Seller/Admin chỉ được chuyển trạng thái theo State: COD `Pending → Confirmed`; Momo `Pending → Paid → Confirmed`;
   sau đó `Confirmed → Shipping → Delivered`.
   Khi xác nhận, phát `OrderConfirmedEvent` sau SaveChanges để Shipping/Notification có thể xử lý độc lập.
6. Customer chỉ được hủy đơn của mình khi `Pending`; hệ thống hoàn kho trước khi lưu trạng thái `Cancelled`,
   để lỗi hoàn kho không làm đơn bị hủy mất khả năng thử lại.
   Đơn đã thanh toán/xác nhận không thể bị hủy theo luồng demo.

| API | Quyền | Mục đích |
| --- | --- | --- |
| `POST /orders/checkout` | Customer | Tạo đơn COD/Momo |
| `GET /orders?page=1&take=20` | Customer | Danh sách đơn của chính mình |
| `GET /orders/{id}` | Customer | Chi tiết đơn của chính mình |
| `POST /orders/{id}/cancel` | Customer | Hủy đơn Pending, hoàn kho |
| `GET /seller/orders` | Seller | Các đơn có sản phẩm của SellerId hiện tại |
| `POST /seller/orders/{id}/status` | Seller | Chuyển đơn sang Confirmed/Shipping/Delivered |
| `GET /admin/orders` | Admin | Danh sách tất cả đơn |
| `POST /admin/orders/{id}/status` | Admin | Cập nhật trạng thái theo State hợp lệ |
| `POST /payments/momo/callback` | Public callback (chỉ Development + `AppMode=Mock`) | Xử lý callback Momo mock, lặp lại an toàn |

Tất cả API giữ response envelope hiện có `{ statusCode, message, data }`; `OrderStatus` được JSON hóa thành
chuỗi. Danh sách dùng chung page response, tối đa 50 đơn mỗi trang. Seller/Admin không thể gán trạng thái
tùy ý: state machine chỉ cho phép bước kế tiếp hợp lệ.

## Pattern được dùng

- **Facade** — `CheckoutFacade` là một điểm vào cho luồng checkout; controller không biết thứ tự gọi Cart,
  Catalog, Promotion, Inventory, Shipping, Payment và persistence.
- **State** — `OrderState` và các state cụ thể quyết định hành động hợp lệ; không rải các điều kiện
  `if (status == ...)` khắp controller.
- **Strategy** — PaymentService chọn provider bằng mã `cod`/`momo`.
- **Adapter** — `MomoProvider` chuyển giao diện nội bộ `IPaymentProvider` thành giao dịch mô phỏng Momo.
- **Template Method** — `PaymentProviderBase.CreatePaymentAsync` giữ thứ tự Validate → Build → Send → Map.
  COD và Momo chỉ cung cấp các bước khác nhau.
- **Observer** — Order phát OrderPlaced/OrderConfirmed/OrderCancelled và PaymentSucceeded; hạ tầng chung phát
  các event sau khi `SaveChanges` thành công.

`MockIntegrationKit` của module E có provider với code `mock`, nhưng hiện không được đăng ký vào
`PaymentService`; phần D đăng ký `cod` và `momo` riêng. Đây là hai code khác nhau, không phải hai provider
cùng xử lý một payment method.

## Chạy backend

Yêu cầu .NET SDK 10.0.401 (được khóa trong `backend/global.json`) và PostgreSQL.

```powershell
cd backend
dotnet restore --source https://api.nuget.org/v3/index.json
dotnet tool restore --add-source https://api.nuget.org/v3/index.json
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Port=5432;Database=ecommerce;Username=postgres;Password=<mật khẩu>" --project src/Ecommerce.Api
dotnet test --no-restore
dotnet run --project src/Ecommerce.Api
```

Tạo database PostgreSQL `ecommerce` trước khi chạy. Môi trường Development tự áp migration `AddOrdering`
cùng các migration hiện có. Kiểm tra API sống tại
`http://localhost:5119/health`; OpenAPI tại `http://localhost:5119/openapi/v1.json`.
Yêu cầu mẫu cho toàn bộ endpoint nằm trong [Ordering.http](../backend/src/Ecommerce.Api/Ordering.http).

Tài khoản Admin mẫu: `admin@shop.local` / `Admin@123456`. Đăng ký Customer qua `/auth/register`; Seller
có thể chọn `"role": "Seller"`. Không thể tự đăng ký Admin. Đăng nhập sẽ thiết lập cookie `APP_TOKEN`;
Postman cũng có thể truyền `Authorization: Bearer <token>`.

## Chạy giao diện

```powershell
cd frontend
npm install
copy .env.development.example .env.development
npm run dev
```

Customer mở `http://localhost:4000/checkout` để đặt COD/Momo và `/orders` để xem/hủy đơn Pending. Giao diện
dùng cookie auth và client API chung; quyền thật vẫn được kiểm tra ở backend. Loại đơn Momo trả về URL
`mock://...`; đây chỉ là dấu hiệu mô phỏng, không phải URL có thể thanh toán thật.

## Callback Momo ở chế độ demo

Sau khi tạo đơn Momo, lấy `order.id` trong response rồi gửi:

```http
POST http://localhost:5119/payments/momo/callback
Content-Type: application/json

{
  "orderId": "<order-guid>",
  "paid": "true",
  "reference": "MOMO-demo-reference"
}
```

Endpoint callback chỉ hoạt động khi **đồng thời** môi trường là Development và `AppMode=Mock`. Nó không xác minh
chữ ký Momo; tuyệt đối không bật callback mock ở môi trường nhận thanh toán thật. Callback trùng, callback có
reference khác sau khi đơn đã Paid, callback sai payment method, hoặc callback đến sau khi đơn đã Cancelled
không đổi trạng thái; trường hợp reference lạ/đơn đã hủy được ghi log để đối soát. Khi nối sandbox thật, cần
thay phần gửi yêu cầu và xác minh chữ ký/currency/amount/reference trong `MomoProvider`, đồng thời triển khai
callback endpoint riêng có xác thực chữ ký.

Nếu thao tác xóa giỏ lỗi sau khi Order và payment đã lưu, checkout vẫn trả kết quả đơn thành công và ghi log
lỗi dọn giỏ để tránh client tạo lại đơn chỉ vì nhận lỗi response. Điều này **không phải idempotency key**:
double-click đồng thời vẫn cần được giải quyết bằng cơ chế chống trùng nếu yêu cầu ở bản production.

Đơn nhiều Seller vẫn là một Order với trạng thái chung. Seller không thể chuyển trạng thái cho đơn chứa hàng
của shop khác; chỉ Admin có thể xử lý loại đơn này trong bản hiện tại.

## Giới hạn khi ghép nhóm

Checkout phụ thuộc `ICartService`, `ICatalogService`, `IInventoryService`, `IShippingService` và
`IPromotionService`. Các module B/C/E trong repository hiện vẫn có TODO đăng ký một số service; API host
hiện có thể fail khi khởi động ở Development vì DI validation phát hiện thiếu `IInventoryService`. Các
collaborator của checkout cũng cần được triển khai/đăng ký trước khi checkout tích hợp hoạt động.
`dotnet test` dùng fake collaborators nên vẫn kiểm tra được nghiệp vụ D mà không cần chờ module khác.

Trong bản demo hiện tại, một đơn là một Order aggregate và có thể chứa nhiều SellerId. Seller chỉ nhận
các dòng hàng của shop mình và subtotal tương ứng; không nhận tổng tiền/chi tiết sản phẩm của Seller khác.
Vì trạng thái là toàn đơn, Seller chỉ được cập nhật đơn mà mọi dòng hàng đều thuộc shop mình; đơn nhiều
Seller cần Admin xử lý hoặc nhóm nên tách đơn theo shop ở bước mở rộng.
