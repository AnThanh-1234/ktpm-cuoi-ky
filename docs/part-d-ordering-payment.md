# Hướng dẫn phần D: Ordering và Payment

Tài liệu ôn vấn đáp chi tiết: [part-d-viva-guide.md](./part-d-viva-guide.md).

Phần D hiện gồm backend Ordering/Payment, trang Customer checkout/danh sách/chi tiết đơn và test nghiệp vụ.
Thiết kế giữ các module riêng: Ordering gọi các module khác qua `Contracts/`, Payment không truy cập entity
Ordering mà gọi `IOrderPaymentService`.

## Nghiệp vụ

1. Customer đã đăng nhập gửi địa chỉ, phương thức `cod` hoặc `momo`, và voucher tùy chọn.
2. `CheckoutFacade` kiểm tra giỏ, đọc lại sản phẩm hiện hành, lấy phí ship và mức giảm giá. Voucher có thể
   được preview ở `POST /promotions/apply` khi bật `NEXT_PUBLIC_PROMOTION_PREVIEW_ENABLED=true` sau khi
   module Promotion tích hợp; checkout vẫn tính lại ở backend.
3. Facade yêu cầu Inventory giữ tồn kho nguyên tử, lưu đơn + các dòng sản phẩm (snapshot tên/giá/SellerId),
   tạo yêu cầu thanh toán rồi xóa giỏ.
4. Đơn COD bắt đầu ở `Pending` và có thể được xác nhận. Đơn Momo phải nhận callback thanh toán thành công
   để chuyển `Pending → Paid` trước khi xác nhận. Nếu tổng tiền bằng 0, checkout bỏ qua provider và tự đánh
   dấu `Paid` với reference `NO_PAYMENT_REQUIRED`.
5. Seller/Admin chỉ được chuyển trạng thái theo State: COD `Pending → Confirmed`; Momo `Pending → Paid → Confirmed`;
   sau đó `Confirmed → Shipping → Delivered`.
   Khi xác nhận, phát `OrderConfirmedEvent` sau SaveChanges để Shipping tạo vận đơn, lưu `TrackingId` và
   Notification xử lý độc lập.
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

Checkout nhận header `Idempotency-Key` (GUID); frontend giữ cùng key trong suốt một lần gửi/retry. Cùng
Customer + key luôn trả lại đơn cũ, kể cả request gửi lại có nội dung khác; backend không so sánh payload.
Khi địa chỉ, phương thức thanh toán, voucher hoặc ý định mua thay đổi, frontend tạo key mới. Đơn lưu snapshot
giá/tên/seller; `trackingId` được trả về khi Shipping tạo vận đơn. Biến thể thuộc phần B và không nằm trong
model/migration Ordering của phần D để tránh xung đột với PR #7.

Sơ đồ 4+1 process view và sequence checkout/callback/cancel/tracking: [part-d-process-view.md](./part-d-process-view.md).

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

Customer mở `http://localhost:4000/checkout` để đặt COD/Momo và `/orders` để xem/hủy đơn
Pending. Sau khi checkout, giao diện chuyển tới `/checkout/result/{id}`. Với `.env.development` có
`NEXT_PUBLIC_APP_MODE=Mock`, trang này có nút giả lập thanh toán Momo; nút chỉ xuất hiện trong frontend
Development và backend vẫn chỉ chấp nhận callback khi môi trường Development + `AppMode=Mock`. Giao diện
dùng cookie auth và client API chung; quyền thật vẫn được kiểm tra ở backend. `mock://...` không phải URL
có thể thanh toán thật. Voucher preview bị ẩn mặc định; chỉ đặt
`NEXT_PUBLIC_PROMOTION_PREVIEW_ENABLED=true` sau khi PR #8 cung cấp endpoint `/promotions/apply`.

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
lỗi dọn giỏ để tránh client tạo lại đơn chỉ vì nhận lỗi response. `Idempotency-Key` cùng unique index theo
Customer chặn việc tạo đơn/trừ kho lần hai cho cùng một lần gửi. Nếu cùng key đã gắn với đơn bị hủy, API trả
Conflict; khách cần bắt đầu checkout mới với key mới.

Đơn nhiều Seller vẫn là một Order với trạng thái chung. Seller không thể chuyển trạng thái cho đơn chứa hàng
của shop khác; chỉ Admin có thể xử lý loại đơn này trong bản hiện tại.

## Giới hạn khi ghép nhóm

Checkout phụ thuộc `ICartService`, `ICatalogService`, `IInventoryService`, `IShippingService` và
`IPromotionService`. Inventory và Shipping/Notification đã có phần triển khai tích hợp, nhưng Cart/Promotion
(PR #8) và Seller Orders/variant contracts (PR #7) vẫn cần merge và thống nhất hợp đồng. Vì vậy unit/E2E test
hiện thay collaborator bằng fakes; chúng kiểm tra HTTP pipeline và quy tắc D nhưng chưa chứng minh toàn bộ
checkout/voucher flow với tất cả module thật. Chạy E2E tích hợp thật sau khi #7/#8 đã merge.

Trong bản demo hiện tại, một đơn là một Order aggregate và có thể chứa nhiều SellerId. Seller chỉ nhận
các dòng hàng của shop mình và subtotal tương ứng; không nhận tổng tiền/chi tiết sản phẩm của Seller khác.
Vì trạng thái là toàn đơn, Seller chỉ được cập nhật đơn mà mọi dòng hàng đều thuộc shop mình; đơn nhiều
Seller chỉ Admin xử lý được trong phiên bản này. Đây là giới hạn đã chấp nhận cho bản một tuần; có thể mở
rộng bằng cách tách đơn theo shop sau khi nhóm thống nhất nghiệp vụ.
