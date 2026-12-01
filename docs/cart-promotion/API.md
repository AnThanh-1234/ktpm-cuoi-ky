# API Cart và hợp đồng Promotion

## Cart HTTP

Các route yêu cầu role `Customer`. `CustomerId` lấy từ `ICurrentUser.Id`. Body theo JSON camelCase. Mỗi thao tác thành công trả HTTP 200 và envelope gồm `statusCode`, `message` và `data`.

| Method và route | Request | Hành vi |
| --- | --- | --- |
| `GET /cart` | Không có | Đọc giỏ hiện tại. Giỏ chưa có dòng trả danh sách rỗng và tổng bằng 0. |
| `POST /cart/items` | `{ "productId": "<uuid>", "quantity": 2, "variantId": "<uuid?>"}` | Thêm hoặc cộng dồn vào dòng `(productId, variantId)` hiện có. Bắt buộc truyền `variantId` nếu sản phẩm có biến thể. `quantity` và số lượng sau khi cộng phải trong khoảng 1–99. |
| `PUT /cart/items/{productId}?variantId=<uuid>` | `{ "quantity": 3 }` | Đặt số lượng mới cho dòng `(productId, variantId)` đã có (`variantId` tùy chọn cho sản phẩm đơn). Kiểm tra lại khả dụng và tồn theo sản phẩm/biến thể. |
| `DELETE /cart/items/{productId}?variantId=<uuid>` | Không có body | Xóa dòng `(productId, variantId)` của khách hiện tại. Xóa lại một dòng đã vắng mặt trả giỏ hiện tại. |

`data` chứa `customerId`, `items`, `totalQuantity` và `subtotal`. Một dòng chứa `productId`, `variantId`, `variantLabel`, `name`, `unitPrice`, `quantity` và `isAvailable`. Tên, nhãn biến thể và giá lấy từ Catalog hiện tại (ưu tiên giá biến thể nếu có `variantId`). Nếu sản phẩm hoặc biến thể đã mất, dòng vẫn có thể xóa và được hiển thị với giá 0 và `isAvailable: false`. Giỏ kiểm tra tồn bằng `IStockReader` (`GetStockAsync` / `GetVariantStockAsync`); checkout chịu trách nhiệm reserve tồn và định giá đơn.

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
| `DELETE /admin/vouchers/{code}` | Mã trên route | Xác nhận xóa. Mã ngừng áp dụng ngay sau khi xóa. |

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
