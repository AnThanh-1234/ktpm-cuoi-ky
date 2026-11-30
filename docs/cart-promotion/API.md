# API Cart và hợp đồng Promotion

## Cart HTTP

Các route yêu cầu role `Customer`. `CustomerId` lấy từ `ICurrentUser.Id`. Body theo JSON camelCase. Mỗi thao tác thành công trả HTTP 200 và envelope gồm `statusCode`, `message` và `data`.

| Method và route | Request | Hành vi |
| --- | --- | --- |
| `GET /cart` | Không có | Đọc giỏ hiện tại. Giỏ chưa có dòng trả danh sách rỗng và tổng bằng 0. |
| `POST /cart/items` | `{ "productId": "<uuid>", "quantity": 2 }` | Thêm hoặc cộng dồn vào dòng hiện có. `quantity` và số lượng sau khi cộng phải trong khoảng 1–99. |
| `PUT /cart/items/{productId}` | `{ "quantity": 3 }` | Đặt số lượng mới cho một dòng đã có. Kiểm tra lại khả dụng và tồn. |
| `DELETE /cart/items/{productId}` | Không có body | Xóa dòng của khách hiện tại. Xóa lại một dòng đã vắng mặt trả giỏ hiện tại. |

`data` chứa `customerId`, `items`, `totalQuantity` và `subtotal`. Một dòng chứa `productId`, `name`, `unitPrice`, `quantity` và `isAvailable`. Tên và giá lấy từ Catalog hiện tại. Nếu sản phẩm đã mất, dòng vẫn có thể xóa và được hiển thị bằng mã sản phẩm, giá 0 và `isAvailable: false`. Giỏ kiểm tra tồn bằng `IStockReader`; checkout chịu trách nhiệm reserve tồn và định giá đơn.

| HTTP | Trường hợp |
| --- | --- |
| `400` | Hết/thiếu hàng (`MSE10001`) hoặc payload JSON sai kiểu/cú pháp theo validation chung. |
| `401`, `403` | Thiếu phiên, phiên không hợp lệ hoặc role khác Customer. |
| `404` | Thêm/sửa sản phẩm thiếu hoặc ẩn, hoặc sửa dòng không có trong giỏ. |
| `409` | Cập nhật xung đột với một lần ghi khác. Đọc lại giỏ trước khi thử lại. |
| `422` | Lỗi theo từng trường, ví dụ số lượng ngoài khoảng hoặc mã sản phẩm rỗng trong body thêm. |

## Promotion nội bộ

`IPromotionService.ApplyAsync(code, subtotal, shippingFee, ct)` nhận phí ship từ caller. Kết quả gồm `ItemsDiscount`, `ShippingDiscount`, `VoucherCode`, `OriginalPrice`, `TotalDiscount` và `FinalPrice`.

Mã rỗng hoặc chỉ có khoảng trắng nghĩa là không dùng voucher. Mã được trim và tra không phân biệt hoa thường. Mã không có trong cấu hình, hết hạn hoặc không đạt điều kiện trả lỗi `422` ở trường `voucherCode` (`MSE10002`). Tiền hàng và phí ship đầu vào phải không âm.

Cấu hình một voucher bằng `Promotion:Vouchers:<CODE>` hoặc các biến môi trường tương ứng `Promotion__Vouchers__<CODE>__<Field>`. Một mã có thể áp giảm tiền hàng, FreeShip hoặc cả hai. Các trường hỗ trợ gồm `Kind` (`None`, `Fixed`, `Percentage`), `Value`, `MinimumSubtotal`, `ExpiresAt` và `FreeShipping`. Gói triển khai không kèm mã mặc định. Phạm vi hiện tại xử lý một mã mỗi lần và chưa có quản trị voucher hay quota sử dụng.

Chưa có endpoint preview Promotion/Shipping. Checkout đã gọi hợp đồng Promotion hiện tại, nhưng thực thi đầy đủ vẫn cần `IShippingService` của Shipping.
