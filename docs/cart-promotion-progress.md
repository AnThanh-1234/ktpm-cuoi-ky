# Tiến độ Developer C

Nhánh `cart-promotion` bắt đầu từ `67be7fc`. Đã khảo sát cấu trúc repository, CI, định tuyến frontend, DI, xác thực, EF Core và các hợp đồng liên quan. Repository dùng Next.js App Router, MUI, Redux và Axios. Layout chính và trang quản trị người dùng đã có. Việc bổ sung layout quản trị dùng chung cần thống nhất phạm vi với E.

| Ngày | Trạng thái | Kết quả hoặc điều kiện để tiếp tục |
| --- | --- | --- |
| 1 | Đang thực hiện | Đã bổ sung hợp đồng và kiểm chứng backend cùng OpenAPI Development. Còn chờ xác nhận các điểm tích hợp A/B/D/E. |
| 2 | Chưa bắt đầu | Cần qua cổng ngày 1, có Catalog chạy thật, chốt cách kiểm tra khả dụng và phối hợp migration. |
| 3 | Chưa bắt đầu | Cần qua cổng ngày 2 và chốt dữ liệu voucher, quy tắc FreeShip và cách nhận phí ship. |
| 4 | Chưa bắt đầu | Cần hợp đồng HTTP, trạng thái khả dụng của API và thông tin ảnh sản phẩm. |
| 5 | Chưa bắt đầu | Cần Cart, Promotion, OpenAPI chạy thật và hợp đồng điều hướng checkout. Sinh và xem xét đưa bản type dùng chung vào repo khi API và schema phản hồi đã ổn định. |
| 6 | Chưa bắt đầu | Cần mã nghiệp vụ, giao diện và môi trường chạy kiểm thử. |
| 7 | Chưa bắt đầu | `API.md`, `REVIEW.md` và báo cáo kiến trúc sẽ dựa trên API đã triển khai hoặc hợp đồng đã chốt. |

## Tệp ngày 1

- `backend/src/Ecommerce.Api/Modules/Cart/Contracts/CartContracts.cs` bổ sung hợp đồng `ICartItemService`, DTO thêm/cập nhật và `TotalQuantity`. `ICartService` tiếp tục là hợp đồng đọc và xóa giỏ cho checkout.
- `backend/src/Ecommerce.Api/Modules/Promotion/Contracts/PromotionContracts.cs` giải thích hai khoản giảm độc lập trong `PromotionResult`.
- `frontend/package.json` thêm `npm run gen-api`. Lệnh dùng `openapi-typescript` 7.6.1 từ devDependencies, đọc `OPENAPI_URL` hoặc mặc định `http://localhost:5119/openapi/v1.json`, rồi sinh và định dạng `frontend/src/shared/types/openapi.d.ts` bằng Prettier. Trong phạm vi PR #3, file đầu ra được sinh cục bộ để kiểm chứng. Việc đưa type dùng chung vào repo chuyển sang Ngày 5.
- `docs/cart-promotion-progress.md` ghi các phần đã thực hiện và điều kiện còn thiếu. Nhật ký này được chuyển từ root theo review PR #3.

## Kiểm chứng hợp đồng ngày 1

- `ICartService` đọc và xóa toàn bộ giỏ cho checkout. `ICartItemService` thêm, cập nhật và xóa từng mặt hàng. Thêm nhận mã sản phẩm và số lượng. Cập nhật nhận mã sản phẩm riêng và số lượng trong DTO. Xóa chỉ cần mã sản phẩm, với `CustomerId` lấy từ phiên xác thực.
- `PromotionResult` tách `ItemsDiscount` và `ShippingDiscount`. `IPromotionService` nhận mã voucher tùy chọn, tiền hàng và phí ship. Hai hợp đồng của C cung cấp dữ liệu cơ bản cho `CheckoutFacade` trong kế hoạch. Checkout thực tế còn cần quy ước của D về voucher, transaction và thời điểm xóa giỏ, cùng nguồn phí ship của E.
- Đã đối chiếu các hợp đồng Catalog, Inventory, Ordering và Shipping với kế hoạch. Diff từ `67be7fc` đến `ea1e8fd` chỉ gồm thay đổi phạm vi C. Lượt kiểm chứng mới tạo type từ OpenAPI và cập nhật tiến độ.

## Kết quả chạy ngày 1

- `dotnet --list-sdks` thấy 7.0.405, 9.0.310 và 10.0.404. Từ `backend/`, `dotnet --version` chọn 10.0.404 theo `version: 10.0.401` và `rollForward: latestFeature` của `global.json` hiện có.
- `dotnet restore` thành công sau khi chạy với quyền đọc `NuGet.Config`. `dotnet build --no-restore` thành công với 0 lỗi và 1 cảnh báo `CS8631` ở `PagingTests.cs:192`. `dotnet test --no-build --no-restore` đạt 83/83, 0 lỗi, 0 bỏ qua.
- Shell mặc định thiếu Node/npm trong `PATH` và tài khoản sandbox bị từ chối đọc thư mục phiên bản NVM. Phiên được cấp quyền chạy được Node `22.22.3` và npm `10.9.8` bằng `PATH` tạm thời. Lockfile v3 khớp các khai báo dependency và devDependency, Next yêu cầu Node `>=20.9.0`.
- `npm ci` đã thành công theo lockfile. Lần lint đầu sau khi sinh type báo 399 lỗi định dạng từ file sinh tự động. Sau khi thêm bước Prettier vào `gen-api` và sinh lại file, `npm run build` đạt, gồm kiểm tra TypeScript. `npm run lint` đạt với 0 lỗi và 193 cảnh báo.
- Backend chạy Development bằng profile `http`. Lượt kiểm tra sử dụng biến môi trường tạm thời để tắt auto-migrate, seed Admin và Windows Event Log trong sandbox. `GET http://localhost:5119/openapi/v1.json` trả HTTP 200 và OpenAPI 3.1.1.
- `npm run gen-api` thành công với `openapi-typescript` 7.6.1. File `frontend/src/shared/types/openapi.d.ts` được sinh từ schema đang phục vụ và được đối chiếu với 10 đường dẫn, 11 thao tác HTTP và tên 3 schema thành phần. Các endpoint đang công bố thuộc Health, Identity và quản trị người dùng.

## Phối hợp để tiếp tục

| Người | Phần đang chờ | Cần xác nhận hoặc cung cấp |
| --- | --- | --- |
| A | Ngày 1–2, migration | Xác nhận cách phối hợp migration và model snapshot. `Program.cs` đã gọi các extension đăng ký module C. `AppDbContext` tự nạp cấu hình EF trong assembly. |
| B | Ngày 1–2, tra sản phẩm và khả dụng | Triển khai và đăng ký `ICatalogService.GetProductAsync/GetProductsAsync`. Xác nhận cách cung cấp ảnh và liệu Cart cần kiểm tra tồn đọc độc lập. `IInventoryService.TryReserveAsync` và `ReleaseAsync` làm thay đổi tồn kho. |
| D | Ngày 1 và ngày 4–5, hợp đồng checkout | Xác nhận route, cách truyền voucher sang checkout và thời điểm đọc/xóa giỏ. |
| E | Ngày 1 và ngày 3–5, phí giao hàng | Xác nhận đầu vào báo phí trước khi có đơn. `IShippingService.QuoteAsync` hiện nhận `ShipmentRequest` có `OrderId`, địa chỉ và trọng lượng. Xác nhận phạm vi layout Admin nếu cần bổ sung. |

## Điều kiện bắt đầu ngày 2

1. Đã đạt phần kiểm tra môi trường, backend restore/build/test, OpenAPI Development, sinh type và frontend build/lint.
2. Còn chờ các bên xác nhận điểm tích hợp trong bảng trên. Cart cần Catalog thật và cách kiểm tra khả dụng được B chốt trước khi viết service. A xác nhận quy trình migration trước khi chỉnh schema. Nguồn voucher và điều kiện FreeShip cần được chốt trước khi triển khai Promotion.

**Kết luận: Ngày 1 chưa đạt Definition of Done.** Các xác nhận tích hợp trong bảng vẫn đang chờ. Ngày 2–7 chưa bắt đầu.
