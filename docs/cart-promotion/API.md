# API Cart và hợp đồng Promotion

## Cart HTTP

Các route yêu cầu role `Customer`. `CustomerId` lấy từ `ICurrentUser.Id`. Body theo JSON camelCase. Mỗi thao tác thành công trả HTTP 200 và envelope gồm `statusCode`, `message` và `data`.

| Method và route | Request | Hành vi |
| --- | --- | --- |
| `GET /cart` | Không có | Đọc giỏ hiện tại. Giỏ chưa có dòng trả danh sách rỗng và tổng bằng 0. |
| `POST /cart/items` | `{ "productId": "<uuid>", "quantity": 2, "variantId": "<uuid?>"}` | Thêm hoặc cộng dồn vào dòng `(productId, variantId)` hiện có. Bắt buộc truyền `variantId` nếu sản phẩm có biến thể. `quantity` và số lượng sau khi cộng phải trong khoảng 1–99. |
| `PUT /cart/items/{productId}?variantId=<uuid>` | `{ "quantity": 3 }` | Đặt số lượng mới cho dòng `(productId, variantId)` đã có (`variantId` tùy chọn cho sản phẩm đơn). Kiểm tra lại khả dụng và tồn theo sản phẩm/biến thể. |
| `DELETE /cart/items/{productId}?variantId=<uuid>` | Không có body | Xóa dòng `(productId, variantId)` của khách hiện tại. Xóa lại một dòng đã vắng mặt trả giỏ hiện tại. |

`data` chứa `customerId`, `items`, `totalQuantity` và `subtotal`. Một dòng chứa `productId`, `variantId`, `variantLabel`, `sku`, `imageUrl`, `name`, `unitPrice`, `quantity` và `isAvailable`. Tên, nhãn biến thể và giá lấy từ Catalog hiện tại. SKU và ảnh lấy từ biến thể khi Catalog cung cấp. Nếu sản phẩm hoặc biến thể đã mất, dòng vẫn có thể xóa và được hiển thị với giá 0 và `isAvailable: false`. Giỏ kiểm tra tồn bằng `IStockReader` (`GetStockAsync` / `GetVariantStockAsync`). Checkout chịu trách nhiệm reserve tồn và định giá đơn.

| HTTP | Trường hợp |
| --- | --- |
| `400` | Hết/thiếu hàng (`MSE10001`) hoặc payload JSON sai kiểu/cú pháp theo validation chung. |
| `401`, `403` | Thiếu phiên, phiên không hợp lệ hoặc role khác Customer. |
| `404` | Thêm/sửa sản phẩm thiếu hoặc ẩn, hoặc sửa dòng không có trong giỏ. |
| `409` | Cập nhật xung đột với một lần ghi khác. Đọc lại giỏ trước khi thử lại. |
| `422` | Lỗi theo từng trường, ví dụ số lượng ngoài khoảng hoặc mã sản phẩm rỗng trong body thêm. |

## Admin quản lý mã giảm giá và FreeShip

Tất cả các route dưới đây yêu cầu role `Admin`. Mã chỉ dùng chữ Latin, số, `-` hoặc `_`, tối đa 50 ký tự và được lưu viết hoa. Mã là khóa của voucher. `PUT` cập nhật quy tắc theo mã đã có.

| Method và route | Request | Response `data` |
| --- | --- | --- |
| `GET /admin/vouchers` | Không có | Danh sách voucher, gồm mã đang tắt hoặc hết hạn. |
| `GET /admin/vouchers/{code}` | Mã trên route | Chi tiết `VoucherDto`. |
| `POST /admin/vouchers` | `code` và quy tắc giảm giá | Voucher vừa tạo. |
| `PUT /admin/vouchers/{code}` | Quy tắc giảm giá và `isActive` | Voucher sau cập nhật. |
| `DELETE /admin/vouchers/{code}` | Mã trên route | Xác nhận xóa. Nếu đã có khách nhận thì trả `409`. Admin có thể tắt mã để giữ lịch sử đã nhận. |

Ví dụ tạo một mã FreeShip bằng `POST /admin/vouchers`:

```json
{
  "code": "SHIPFREE",
  "kind": "None",
  "value": 0,
  "freeShipping": true,
  "minimumSubtotal": 100000,
  "expiresAt": null,
  "isActive": true
}
```

Để tạo mã giảm hàng, dùng `kind: "Fixed"` hoặc `"Percentage"` và `value` dương. Phần trăm tối đa là 100. Một mã có thể bật `freeShipping` cùng với một khoản giảm hàng. `422` báo quy tắc hoặc mã sai, `404` báo thiếu mã khi đọc/sửa/xóa và `409` báo mã trùng hoặc bản ghi đã bị xóa khi đang sửa.

## Customer xem trước khi áp mã

`POST /promotions/apply` yêu cầu role `Customer` và body `{ "voucherCode": "SHIPFREE", "address": "123 Đường ABC" }`. Server lấy giỏ theo phiên của khách, tính subtotal và báo phí giao hàng. Client chỉ gửi mã và địa chỉ. `data` trả `subtotal`, `shippingFee` và `promotion` với chi tiết hai khoản giảm và tổng sau giảm.

Endpoint này dùng để cập nhật số tiền dự kiến trên màn checkout. Lượt xem trước không tạo đơn, giữ hàng hay tiêu thụ mã. Khi xác nhận, FE gửi lại `voucherCode` trong `POST /orders/checkout`. D đã có lời gọi `IPromotionService.ApplyAsync` trong `CheckoutFacade` để tính lại với giá và phí ship của đơn. Mã thuần FreeShip, mã giảm hàng và mã kết hợp đều đi qua cùng flow. Contract checkout hiện nhận một `voucherCode`.

Quote dùng trực tiếp `IShippingService` (đã đăng ký từ module Shipping) để tính phí vận chuyển đồng nhất với `CheckoutFacade`.

CartPage chỉ mở preview và chuyển sang checkout cho toàn bộ giỏ. FE tải lại giỏ khi cửa sổ lấy focus và trước khi chuyển trang hoặc preview. Nếu danh sách, số lượng, giá hoặc khả dụng thay đổi, khách phải xem và xác nhận lại lựa chọn. Giỏ được kiểm tra lại sau preview trước khi hiển thị kết quả. Checkout hiện đọc toàn bộ giỏ và chưa có snapshot/version trong request, nên server vẫn có thể nhận một phiên bản giỏ khác nếu nó đổi sau lượt kiểm tra cuối.

## Kho voucher Customer

Các endpoint dùng role `Customer` và lấy tài khoản từ `ICurrentUser.Id`. Thành công trả HTTP 200 với `data` trong envelope chuẩn.

| Endpoint | Request | Kết quả |
| --- | --- | --- |
| `GET /promotions/vouchers` | Không có | Voucher đang bật và còn hạn, kèm trạng thái nhận của khách hiện tại. |
| `GET /promotions/vouchers/saved` | Không có | Voucher khách hiện tại đã nhận, gồm mã hết hạn hoặc đã tắt. |
| `POST /promotions/vouchers/claim` | `{ "code": "DEMO10" }` | Lưu hoặc trả lại bản ghi đã nhận của khách đó. Gửi lại cùng mã không tạo dòng mới. |

Mỗi dòng gồm `voucher`, `claimedAt`, `usedAt` và `status` (`available`, `saved`, `expired`, `disabled` hoặc `used`). Claim mã thiếu trả `404`, lần nhận đầu tiên với mã tắt/hết hạn trả `400`, body thiếu hoặc sai chiều dài trả `422`. Route `/vouchers` có các tab tất cả, giảm sản phẩm, miễn phí vận chuyển và đã lưu.

Migration `AddCustomerVouchers` thêm bảng `promotion_customer_vouchers`, khóa chính `(customer_id, voucher_code)` và FK tới `promotion_vouchers.code`. PostgreSQL chèn claim theo điều kiện hiệu lực và bỏ qua xung đột trên khóa chính. Dữ liệu voucher hiện có được giữ nguyên.

Preview yêu cầu claim thuộc Customer hiện tại, chưa được giữ cho một đơn và chưa dùng. Mã thiếu, thuộc khách khác, đã dùng, hết hạn hoặc bị tắt trả `422 voucherCode` (`MSE10002`). Preview chỉ đọc dữ liệu và không ghi `usedAt`.

### Contract nội bộ cho Developer D

`ICustomerVoucherCheckout` dùng cùng scoped `AppDbContext` và bắt buộc có transaction đang mở. Migration `AddCustomerVoucherOrderReservation` thêm `order_id` nullable. Một claim có thể được giữ bởi một đơn tại một thời điểm.

| Phương thức | Kết quả và thời điểm gọi |
| --- | --- |
| `ReserveAsync(Guid customerId, Guid orderId, string voucherCode, decimal subtotal, decimal shippingFee, CancellationToken ct = default)` | Trả `PromotionResult`. Gọi trong transaction tạo Order trước khi lưu đơn và khởi tạo thanh toán. Lấy Customer từ phiên và dùng cùng Order ID khi thử lại. Mã sai, thiếu claim, đã dùng hoặc đang giữ cho đơn khác ném lỗi `422 voucherCode`. Transaction phải rollback nếu tính giá hoặc tạo đơn thất bại. |
| `ConsumeAsync(Guid customerId, Guid orderId, string voucherCode, CancellationToken ct = default)` | Trả `true` khi ghi `UsedAt` lần đầu hoặc đơn đó đã dùng claim. Trả `false` nếu claim chưa được giữ cho đúng đơn. Gọi trong cùng transaction với chuyển Order sang `Confirmed`. |
| `ReleaseAsync(Guid customerId, Guid orderId, string voucherCode, CancellationToken ct = default)` | Trả `true` khi nhả giữ hoặc claim đã ở trạng thái sẵn sàng. Trả `false` nếu claim đã dùng, thiếu hoặc thuộc một đơn khác. Gọi khi hủy đơn chưa xác nhận, thanh toán thất bại, hoặc giữ chỗ hết hạn theo chính sách của D. |

COD giữ claim khi tạo đơn `Pending` và dùng khi đơn được xác nhận. MoMo giữ claim trước khi khởi tạo thanh toán, callback hợp lệ chỉ chuyển sang `Paid`, và lần xác nhận đơn mới ghi `UsedAt`. Quy tắc và giá được chốt khi giữ claim. Retry đã có Order cần đọc giá lưu trên Order thay vì tính lại. Khi tích hợp, D cần lưu mã voucher trên Order, đặt reserve cùng transaction tạo đơn, consume cùng transaction xác nhận, release cùng đường hủy và bảo đảm payment callback lặp không đảo ngược trạng thái. Test D cần bao phủ COD, MoMo trả tiền rồi xác nhận, callback lặp, hủy/khởi tạo thanh toán thất bại, và hai order cạnh tranh cùng claim.

Điểm xác nhận hiện tại là nhánh `OrderStatus.Confirmed` trong `OrderService.TransitionAsync`. `OrderConfirmedEvent` chỉ có Order ID và Customer ID. Interceptor phát event tại `SavedChangesAsync`, nên khi bổ sung transaction tường minh, D cần bảo đảm dispatch sau commit trước khi cho Shipping/Notification xử lý.

Checkout hiện vẫn gọi `IPromotionService.ApplyAsync` theo hợp đồng cũ. Việc checkout bằng voucher đã claim và tiêu thụ voucher vẫn chờ D nối contract trên.

## Promotion nội bộ

`IPromotionService.ApplyAsync(code, subtotal, shippingFee, ct)` nhận phí ship từ caller. Kết quả gồm `ItemsDiscount`, `ShippingDiscount`, `VoucherCode`, `OriginalPrice`, `TotalDiscount` và `FinalPrice`.

Mã rỗng hoặc chỉ có khoảng trắng nghĩa là không dùng voucher. Mã được trim và tra trong database theo dạng viết hoa. Mã không tồn tại, bị tắt, hết hạn hoặc không đạt điều kiện trả lỗi `422` ở trường `voucherCode` (`MSE10002`). Tiền hàng và phí ship đầu vào phải không âm.

Mã được lưu trong bảng `promotion_vouchers` sau migration `AddCartAndPromotionVouchers`. Admin tạo và sửa mã qua Admin API. `Seed:PromotionVouchers` mặc định bật `true` trong `appsettings.Development.json` để có sẵn `DEMO10` và `DEMOSHIP` khi demo.

### Giới hạn phạm vi hiện tại (Voucher)
- Chỉ áp dụng tối đa **1 mã voucher** cho mỗi đơn hàng.
- **Chưa hỗ trợ giới hạn tổng lượt sử dụng (usage limit / quota)** trên toàn hệ thống.
- **Chưa hỗ trợ giới hạn số lần dùng theo từng khách hàng** (mỗi khách 1 lần) và chưa ghi nhận lịch sử tiêu thụ voucher trong transaction checkout.
- **Chưa hỗ trợ ngày bắt đầu hiệu lực** (`StartsAt`), hiện chỉ kiểm tra hạn sử dụng (`ExpiresAt`) và trạng thái bật/tắt (`IsActive`).

### Mã demo Development

Từ `backend`, sau khi có database và migration voucher, bật `Seed__PromotionVouchers` cho một lượt chạy:

```powershell
$env:Seed__PromotionVouchers = 'true'
dotnet run --project src/Ecommerce.Api --launch-profile http
```

| Mã | Điều kiện |
| --- | --- |
| `DEMO10` | Giảm 10% tiền hàng, subtotal từ 100.000. |
| `DEMOSHIP` | Miễn phí phần phí ship đã quote, subtotal từ 100.000. |

Mỗi mã hết hạn sau 30 ngày tính từ lần tạo. Seed chỉ chạy trong Development khi bật cờ, dùng cùng bảng với CRUD và giữ nguyên mã đã tồn tại. Tắt cờ sau lần khởi tạo nếu muốn giữ các thao tác xóa mã qua lần khởi động tiếp theo. Production bỏ qua cờ seed.
