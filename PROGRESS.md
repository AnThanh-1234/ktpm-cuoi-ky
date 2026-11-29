# Tiến độ Developer C

Nhánh `cart-promotion` bắt đầu từ `67be7fc`. Đã khảo sát cấu trúc repository, CI, định tuyến frontend, DI, xác thực, EF Core và các hợp đồng liên quan. Repository dùng Next.js App Router, MUI, Redux và Axios. Layout chính và trang quản trị người dùng đã có. Việc bổ sung layout quản trị dùng chung cần thống nhất phạm vi với E.

| Ngày | Trạng thái | Kết quả hoặc điều kiện để tiếp tục |
| --- | --- | --- |
| 1 | Đang thực hiện | Đã bổ sung DTO yêu cầu và hợp đồng thao tác từng mặt hàng, tổng số lượng, ghi rõ giới hạn giảm giá, và thêm lệnh sinh type. Chờ kiểm chứng build, sinh type và chốt hợp đồng tích hợp. |
| 2 | Chưa bắt đầu | Cần qua cổng ngày 1, có Catalog chạy thật, chốt cách kiểm tra khả dụng và phối hợp migration. |
| 3 | Chưa bắt đầu | Cần qua cổng ngày 2 và chốt dữ liệu voucher, quy tắc FreeShip và cách nhận phí ship. |
| 4 | Chưa bắt đầu | Cần hợp đồng HTTP, trạng thái khả dụng của API và thông tin ảnh sản phẩm. |
| 5 | Chưa bắt đầu | Cần Cart, Promotion, OpenAPI chạy thật và hợp đồng điều hướng checkout. |
| 6 | Chưa bắt đầu | Cần mã nghiệp vụ, giao diện và môi trường chạy kiểm thử. |
| 7 | Chưa bắt đầu | `API.md`, `REVIEW.md` và báo cáo kiến trúc sẽ dựa trên API đã triển khai hoặc hợp đồng đã chốt. |

## Tệp ngày 1

- `backend/src/Ecommerce.Api/Modules/Cart/Contracts/CartContracts.cs` bổ sung hợp đồng `ICartItemService`, DTO thêm/cập nhật và `TotalQuantity`. `ICartService` tiếp tục là hợp đồng đọc và xóa giỏ cho checkout.
- `backend/src/Ecommerce.Api/Modules/Promotion/Contracts/PromotionContracts.cs` giải thích hai khoản giảm độc lập trong `PromotionResult`.
- `frontend/package.json` thêm `npm run gen-api`. Khi backend Development chạy trên cổng 5119, lệnh đọc `/openapi/v1.json` và sinh `frontend/src/shared/types/openapi.d.ts`.
- `PROGRESS.md` ghi các phần đã thực hiện và điều kiện còn thiếu.

## Kết quả kiểm tra ngày 1

- Backend build/test bị chặn vì môi trường chỉ có SDK 7.0.405 và 9.0.310. `backend/global.json` yêu cầu 10.0.401.
- Frontend sinh type, build và lint bị chặn vì shell không tìm thấy `npm`. Chưa có schema sinh từ server hoặc kết quả test.
- `git diff --check` không báo lỗi khoảng trắng cho mã đã chỉnh sửa.

## Phối hợp để tiếp tục

| Người | Phần đang chờ | Cần xác nhận hoặc cung cấp |
| --- | --- | --- |
| A | Ngày 1–2, môi trường và migration | SDK theo `global.json` và cách phối hợp migration cùng model snapshot. `Program.cs` đã gọi các extension đăng ký module C. `AppDbContext` tự nạp cấu hình EF trong assembly. |
| B | Ngày 1–2, tra sản phẩm và khả dụng | Triển khai và đăng ký `ICatalogService.GetProductAsync/GetProductsAsync`. Xác nhận cách cung cấp ảnh và liệu Cart cần kiểm tra tồn đọc độc lập. `IInventoryService.TryReserveAsync` và `ReleaseAsync` làm thay đổi tồn kho. |
| D | Ngày 1 và ngày 4–5, hợp đồng checkout | Xác nhận route, cách truyền voucher sang checkout và thời điểm đọc/xóa giỏ. |
| E | Ngày 1 và ngày 3–5, phí giao hàng | Xác nhận đầu vào báo phí trước khi có đơn. `IShippingService.QuoteAsync` hiện nhận `ShipmentRequest` có `OrderId`, địa chỉ và trọng lượng. Xác nhận phạm vi layout Admin nếu cần bổ sung. |

Phần độc lập có thể tiếp tục khi môi trường sẵn sàng là chạy build/test, mở OpenAPI Development và kiểm chứng lệnh sinh type. Cần chốt nguồn dữ liệu và điều kiện voucher trước khi đưa quy tắc Promotion vào API thật.
