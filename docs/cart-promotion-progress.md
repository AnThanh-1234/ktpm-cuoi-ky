# Tiến độ Developer C

## Tổng kết lịch sử trước đồng bộ PR #7–#11

Kết quả mới nhất nằm ở mục [Đối chiếu mới nhất](#đối-chiếu-mới-nhất-trên-cart-promotion).

**Cart CRUD, Promotion độc lập và CartPage đã có mã triển khai.** PR #3 đã đưa contracts, validation và generator vào `main`. Phần triển khai Ngày 2–7 đang ở working tree của `cart-promotion` dựa trên `3de1952`.

| Ngày | Đã làm | Còn lại |
| --- | --- | --- |
| 1 | Chốt contracts Cart/Promotion, validation DTO và generator OpenAPI. | Layout Admin trong hàng tiến độ chung chưa hoàn thành. |
| 2 | Có entity, DI, migration `AddCart` và API tải, thêm dồn, sửa, xóa giỏ của Customer. Tính subtotal, tổng số lượng, kiểm tra tồn và xử lý ghi chồng. | Áp và kiểm tra migration trên PostgreSQL thử nghiệm. |
| 3 | Có `PromotionService`, Strategy giảm cố định/phần trăm, chuỗi `VoucherDecorator` và `FreeShipDecorator`. Admin có CRUD voucher/FreeShip trong DB. | Áp `AddPromotionVouchers` lên PostgreSQL thử nghiệm và tạo mã dùng cho demo. |
| 4 | Có `/cart` với trạng thái tải, trống, lỗi, tăng/giảm số lượng, xóa và thông báo “Lỗi: hết hàng”. | Admin UI và VoucherInput có thể nối các API mới. Nút thêm trên màn hình Catalog và ảnh trong giỏ cần phối hợp B. |
| 5 | CartPage gọi Cart API thật qua shared `apiClient` và SWR. Customer có `POST /promotions/apply` để xem trước mã giảm giá hoặc FreeShip. | D nối thao tác áp mã trên UI. Checkout COD trọn luồng vẫn chờ `IShippingService` và kiểm tra trên PostgreSQL. |
| 6 | Có test DTO, HTTP Cart, cạnh tranh trên SQLite, Promotion và module boundary. | Chưa có kết quả browser E2E trên PostgreSQL. |
| 7 | Có API.md, REVIEW.md, sơ đồ 4+1 và kịch bản demo phạm vi C. | Demo chung vẫn chờ các điểm tích hợp. |

### Bằng chứng kiểm tra

- Review PR #8: `dotnet build` và toàn bộ suite **159/159** đạt. Kiểm tra thêm kết quả giảm đúng bằng khoản gốc, khoản âm/vượt giới hạn, voucher tắt và seed lặp lại trong Development. Production không seed kể cả khi bật cờ. `PromotionResult` dùng constructor bắt buộc; hai fixture Ordering được cập nhật theo contract, phần triển khai Ordering giữ nguyên.
- Sinh type từ OpenAPI Development, `npm run build` và `npm run lint` đạt. Lint có 0 lỗi và 196 cảnh báo. Next.js production smoke test trả `307` từ `/cart` về `/login?redirect=%2Fcart` khi chưa đăng nhập. Loading, empty và error đã được rà mã và kiểm tra qua build; chưa kiểm chứng các trạng thái này trong trình duyệt với phiên đăng nhập và PostgreSQL.
- Mã demo `DEMO10` và `DEMOSHIP` dùng cùng bảng `promotion_vouchers` khi bật `Seed__PromotionVouchers=true` trong Development. Xem điều kiện và thời hạn tại [API Cart/Promotion](cart-promotion/API.md#mã-demo-development).
- [PR #8](https://github.com/AnThanh-1234/ktpm-cuoi-ky/pull/8) đang mở trên `8a0d47a`. CRUD, preview, migration voucher và thay đổi review mới vẫn là diff cục bộ. Đối chiếu danh sách file từ [PR #7](https://github.com/AnThanh-1234/ktpm-cuoi-ky/pull/7) xác nhận hai PR cùng sửa snapshot, route, header, `en.json`/`vi.json` và `tien-do-full.md`. Chưa thực hiện tích hợp hai nhánh.
- Lượt bổ sung Admin CRUD và Customer áp mã: **148/148 test backend đạt**. Test HTTP bao phủ phân quyền, tạo/đọc/sửa/xóa, mã trùng, FreeShip, giảm tiền hàng và hiệu lực ngay sau khi sửa/xóa. OpenAPI Development công bố cả sáu thao tác mới. EF xác nhận snapshot khớp và SQL từ `AddCart` chỉ tạo `promotion_vouchers`. PostgreSQL local chưa lắng nghe cổng 5432 nên migration chưa được áp.
- Lượt triển khai gần nhất: backend build và **147/147 test** đạt, frontend build và lint đạt với **0 lỗi, 196 cảnh báo**. Lượt cập nhật tài liệu này đối chiếu các kết quả đã ghi và mã đang có, chưa chạy lại suite.
- EF xác nhận snapshot khớp model. SQL nâng cấp từ `AddCatalogInventory` chỉ tạo `carts` và `cart_items`. PostgreSQL local từ chối kết nối trong lượt xác minh trước, nên kết quả SQL và SQLite chưa thay thế được kiểm tra migration trên PostgreSQL thật.
- Tiến độ chung đánh dấu xanh ba đầu việc riêng của C gồm Cart CRUD, Promotion/Strategy và Decorator. Dòng CartPage/VoucherInput còn gộp phần preview chưa có, nên giữ trạng thái cũ. Các ghi chú lịch sử cạnh dấu tick được giữ theo quy tắc chỉ sửa ký hiệu ngoài phần Tổng quan.

### Cần tham khảo thêm

| Nội dung | Nguồn đối chiếu và câu hỏi còn mở |
| --- | --- |
| API giỏ, CRUD voucher và áp mã | [API Cart/Promotion](cart-promotion/API.md). Xem các route `/cart`, `/admin/vouchers`, `/promotions/apply` và mã lỗi `MSE10001`, `MSE10002`. |
| Kiến trúc, pattern và kịch bản demo | [Review Cart/Promotion](cart-promotion/REVIEW.md). Đối chiếu với test HTTP Cart, SQLite và Promotion khi chuẩn bị trình bày. |
| PostgreSQL và migration | [README](../README.md) và migration `AddCart`. Cần kiểm tra đường nâng từ `AddCatalogInventory` trên PostgreSQL thử nghiệm trước khi xác nhận chạy đầy đủ. |
| Catalog và ảnh | `ICatalogService`, `IStockReader`, `ProductDto`, `ProductResponse`. B cần phối hợp điểm nối nút thêm từ trang sản phẩm và nguồn ảnh cho Cart. |
| Checkout, Shipping và VoucherInput | [Tài liệu Ordering/Payment](part-d-ordering-payment.md), `CheckoutFacade` và `IShippingService`. Nối UI với `/promotions/apply`. Xác minh checkout COD khi DI Shipping sẵn sàng. |

<details>
<summary>Lịch sử khảo sát và triển khai</summary>

Nhánh `cart-promotion` bắt đầu từ `67be7fc`. Đã khảo sát cấu trúc repository, CI, định tuyến frontend, DI, xác thực, EF Core và các hợp đồng liên quan. Repository dùng Next.js App Router, MUI, Redux và Axios. Layout chính và trang quản trị người dùng đã có. Việc bổ sung layout quản trị dùng chung cần thống nhất phạm vi với E.

| Ngày | Trạng thái | Kết quả hoặc điều kiện để tiếp tục |
| --- | --- | --- |
| 1 | Đang thực hiện | PR #3 đã merge. Contracts, validation, test và generator đã kiểm chứng. Hàng dùng chung còn layout Admin chưa xác nhận phạm vi. |
| 2 | Đã triển khai, chờ xác minh PostgreSQL | Cart CRUD, phân quyền, báo hết hàng, migration và test đã có. Môi trường local chưa có PostgreSQL lắng nghe cổng 5432. |
| 3 | Đã triển khai độc lập | PromotionService, cấu hình voucher, Strategy cố định/phần trăm, chuỗi Voucher/FreeShip và test. Chờ dữ liệu voucher thật và Shipping cho demo checkout. |
| 4 | CartPage đã triển khai | Tải giỏ, sửa/xóa, subtotal và lỗi. Chờ Catalog nối nút thêm và chốt nguồn ảnh. VoucherInput xem trước chờ quote và hợp đồng HTTP. |
| 5 | Cart đã nối HTTP/OpenAPI | Bốn route với schema Cart; test HTTP đi qua luồng thêm/sửa/xóa/tải. Checkout COD thật chờ `IShippingService`. |
| 6 | Đã kiểm chứng phần độc lập | Test Cart và Promotion, kiểm tra module boundary, build/test backend và build/lint frontend. Chưa chạy E2E trình duyệt với PostgreSQL. |
| 7 | Đã có tài liệu phần C | `cart-promotion/API.md` và `cart-promotion/REVIEW.md` có 4+1, đối chiếu pattern, kế hoạch test và kịch bản demo. Demo chung vẫn chờ tích hợp. |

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
| B | Ngày 2 và 4, khả dụng và ảnh | `ICatalogService` và `IStockReader` đã đăng ký trên main. Chốt xử lý thiếu dòng tồn, sản phẩm ẩn/hết hàng, kiểm tra số lượng lúc thêm/sửa và cách hiển thị ảnh. `ProductDto` nội bộ thiếu ảnh. `ProductResponse` HTTP có `ImageUrl` và `Stock`. |
| D | Ngày 4–5, hợp đồng checkout | Route và DTO đã có. Xác nhận chuyển voucher từ Cart sang `/checkout`, xử lý concurrent mutation, ranh giới transaction/compensation và việc clear thất bại sau khi đặt đơn. |
| E | Ngày 1 và ngày 3–5, phí giao hàng | Xác nhận đầu vào báo phí trước khi có đơn. `IShippingService.QuoteAsync` hiện nhận `ShipmentRequest` có `OrderId`, địa chỉ và trọng lượng. Xác nhận phạm vi layout Admin nếu cần bổ sung. |

## Điều kiện bắt đầu ngày 2

1. Đã đạt phần kiểm tra môi trường, backend restore/build/test, OpenAPI Development, sinh type và frontend build/lint.
2. Catalog và luồng đọc tồn thực tế đã có trên main. Cần B xác nhận chính sách dùng chúng trong Cart và A xác nhận quy trình migration trước khi chỉnh schema. Nguồn voucher và điều kiện FreeShip cần được chốt trước khi triển khai Promotion.

**Kết luận ngày 1:** Phần kỹ thuật của PR #3 đã merge và kiểm chứng. Ngày 1 chưa đạt Definition of Done của hàng C trong tiến độ chung vì hàng này còn bao gồm layout Admin. Ngày 2–7 chưa bắt đầu.

## Review repository ngày 30/11/2026

- `cart-promotion` ở `3de1952`, trùng `origin/main` và SHA main đọc trực tiếp từ GitHub. Merge đã xác minh gồm #3 Cart/Promotion contracts, #4 Shipping/Notification/Integration, #5 Ordering/Payment và #6 Catalog/Inventory. Working tree sạch trước review. `origin/cart-promotion` vẫn ở `d6b1962`, kém nhánh local 16 commit.
- `dotnet test` chạy mới trên `3de1952` bằng SDK 10.0.404. **136/136 đạt**, gồm test MVC Cart, Catalog, tồn kho SQLite, Ordering/Payment, mock integration và kiến trúc. Có `CS8631` tại `PagingTests.cs:192` và `EF1002` tại `StockServiceTests.cs:132`. `OrderingE2ETests` thay Cart, Catalog, Inventory, Shipping và Promotion bằng test doubles. Chưa chạy lại frontend build/lint hoặc browser E2E trong lượt review.
- Development chạy với auto-migrate và seed tắt. `/health` và `/openapi/v1.json` trả 200. OpenAPI 3.1.1 có 31 đường dẫn, 35 thao tác. GET `/products` và `/categories` trả 500 trong lượt chạy vì PostgreSQL ở `127.0.0.1:5432` từ chối kết nối. Test tự động không xác nhận runtime PostgreSQL của môi trường này.
- OpenAPI đã có schema request cho các route có body. Catalog, Inventory, Identity và một số route Order vẫn thiếu success response body trong schema. Checkout, list/detail đơn của Customer và callback thanh toán công bố `Responsive` ở success response, với `data` chưa định kiểu cụ thể. Generator vẫn dùng dependency local 7.6.1 và `OPENAPI_URL`. Không sinh bản type dùng chung trong lượt review, chờ Ngày 5 và response metadata đã chốt.

### API và hợp đồng liên quan

| Module | HTTP hiện có trên main | Dữ liệu và giới hạn tích hợp |
| --- | --- | --- |
| Cart | Chưa có | `ICartService` đọc/xóa giỏ và `ICartItemService` thêm/sửa/xóa dòng. `CartDto`, `CartItemDto`, validation 1–99 và tổng `int` đã có. Chưa có service DI, entity hay migration. |
| Promotion | Chưa có | `IPromotionService.ApplyAsync` nhận voucher, subtotal và shipping fee. `PromotionResult` tách hai khoản giảm. Chỉ có base `PriceDecorator`, chưa có service DI, entity voucher, decorator cụ thể hay Strategy. |
| Catalog | GET `/products`, `/products/{id}`, `/categories` công khai. Có CRUD Seller và quản trị Admin. | `ProductListQuery` hoặc `id` trả `PageDto<ProductResponse>` hoặc `ProductResponse`. Có tên, giá, ảnh, trạng thái ẩn và stock. Backend C dùng `ICatalogService` đã đăng ký, với `ProductDto` gồm tên, giá, `IsHidden`. |
| Inventory | PUT `/products/{id}/stock` cho Seller sở hữu hoặc Admin. | `SetStockRequest.Quantity` 0–100.000, trả `productId` và `quantity`. Đây là thao tác ghi. C có thể gọi hợp đồng đọc `IStockReader.GetStockAsync` khi đã chốt cách diễn giải dữ liệu. Không có GET tồn kho riêng. Reserve/release dành cho luồng đơn. |
| Ordering | POST `/orders/checkout`, GET `/orders` và `/orders/{id}`, POST `/orders/{id}/cancel` cho Customer. Có list và cập nhật trạng thái Seller/Admin. | `CheckoutRequest` gồm `Address`, `PaymentMethod`, `VoucherCode?`. Kết quả là `CheckoutResponse` với đơn và tham chiếu/URL thanh toán. DI checkout còn thiếu Cart, Promotion, Shipping. Controller Customer dùng chung constructor nên các route Customer khác cũng phụ thuộc khả năng resolve checkout. |
| Shipping | Chưa có | `IShippingService.QuoteAsync(ShipmentRequest)` yêu cầu `OrderId`, địa chỉ và trọng lượng. `ShippingQuote` có `Fee` và `EstimatedDays`. Mock provider và fixed-fee strategy có qua IntegrationKit. Chưa có `IShippingService` được đăng ký cho checkout. |

`CheckoutFacade` hiện đọc giỏ, đọc lại giá Catalog, tạo ID trước quote, áp voucher, reserve tồn, lưu đơn và thiết lập thanh toán. Clear giỏ chạy sau khi thiết lập/lưu thanh toán thành công. Lỗi clear được log và checkout vẫn trả kết quả. Lỗi lưu hoặc thanh toán có các bước hoàn kho/bù trừ, chưa có một transaction bao trùm mọi bước. FE của D đã có `/checkout`, `/orders`, `/orders/[id]`. Form checkout tự nhập voucher và gửi `voucherCode` vào `POST /orders/checkout`. Chưa có chuyển voucher từ Cart.

### Việc tiếp theo

1. **Có thể làm ngay.** Chốt review PR #3 đã merge và ghi nhận bằng chứng trên main. Rà bảng khả dụng bằng các tình huống sản phẩm thiếu, ẩn, stock thiếu và stock thay đổi giữa đọc giỏ với checkout. Chuẩn bị câu hỏi tích hợp và ca test Cart sau khi nhóm chốt quy tắc.
2. **Có thể chuẩn bị.** Vạch trạng thái UI của CartPage/VoucherInput và kế hoạch test HTTP 401/403/422 bằng công cụ shared hiện có. Chưa gán payload, route hoặc placeholder API cho Cart/Promotion.
3. **Phải chờ.** A xác nhận migration/snapshot sau `AddCatalogInventory`. B xác nhận cách kiểm tra khả dụng và chiến lược ảnh. D xác nhận chuyển voucher, clear giỏ và xử lý cạnh tranh/lỗi. E xác nhận quote trước khi có đơn và đơn vị trọng lượng. Nhóm chốt nơi lưu voucher, trường dữ liệu, loại/mức giảm, đơn tối thiểu, giới hạn sử dụng, quy tắc kết hợp, FreeShip và trần giảm phí ship trước khi triển khai Promotion.

File `tien-do-full.md` được đối chiếu nguyên văn. Hàng C về OpenAPI còn gộp layout Admin, các hàng CRUD, Promotion, UI và Decorator chưa hoàn thành. Hàng Contracts đã có dấu xanh. Lượt này không có ô C mới đủ điều kiện tick.

## Chuẩn bị đầu vào Ngày 2

**Trạng thái:** CartService chưa bắt đầu. Các ca dưới đây là kế hoạch kiểm thử. Kết quả nghiệp vụ và HTTP status sẽ được chốt sau khi có xác nhận tương ứng.

### Bằng chứng từ code hiện có

- `CartContracts.cs` có `ICartService.GetCartAsync/ClearAsync` và `ICartItemService.AddItemAsync/UpdateItemAsync/RemoveItemAsync`. Các thao tác nhận `customerId` riêng, với chú thích lấy từ phiên xác thực. DTO thêm/sửa yêu cầu số lượng 1–99. DTO thêm từ chối `Guid.Empty`. `CartDto` tính `TotalQuantity` và `Subtotal` từ các dòng được trả về.
- `CatalogContracts.cs` có `ICatalogService.GetProductAsync/GetProductsAsync`. `ProductDto` có tên, giá, `IsHidden` và mã danh mục. `ProductResponse` có thêm `ImageUrl` và `Stock`. Entity `Product` cho phép đổi giá/ảnh và có trạng thái ẩn. `Category` biểu diễn cây danh mục. Các contract đã đọc chưa chỉ ra một trạng thái khả dụng riêng cho Cart.
- `InventoryContracts.cs` có `IStockReader.GetStockAsync`. `StockService` chỉ trả khóa của dòng `StockItem` tồn tại, nên thiếu khóa phân biệt được với khóa có số lượng 0. Catalog HTTP đang ánh xạ thiếu khóa thành 0 khi tạo `ProductResponse`. Đây là hành vi hiện tại của Catalog. Ý nghĩa đối với Cart còn chờ B. `StockItem` lưu `ProductId` và `Quantity`, với lifecycle nối theo sự kiện Catalog. Reserve/release thay đổi tồn kho.
- `IdentityContracts.cs` có `ICurrentUser.IsAuthenticated`, `Id`, `Role` và vai trò `Customer`. Chưa có controller Cart để áp dụng chính sách HTTP cụ thể.

### Ma trận tình huống Cart

| Tình huống | Điều kiện đầu vào | Contract liên quan | Hành vi đã xác định | Cần xác nhận | Test dự kiến |
| --- | --- | --- | --- | --- | --- |
| Thêm hợp lệ | Khách đã xác thực, mã hợp lệ, sản phẩm hiện, số lượng 1–99 và đủ tồn | `AddCartItemRequest`, `ICartItemService`, `ICatalogService`, `IStockReader`, `CartDto` | DTO chấp nhận định dạng và khoảng số lượng. Chữ ký trả `CartDto`. | B chốt thời điểm đọc tồn và cơ sở tính số lượng khi giỏ đã có dòng. A chốt persistence cho thao tác thêm/cập nhật. | Thêm vào giỏ trống và thêm lại cùng mã; đối chiếu dòng, tổng số lượng và subtotal theo quy tắc đã chốt. |
| Thêm mã không tồn tại | GUID hợp lệ nhưng Catalog trả `null` | `ICatalogService.GetProductAsync`, `AddItemAsync` | Hợp đồng tra một sản phẩm cho phép `null`. | B xác nhận cách phân loại sản phẩm thiếu, trường lỗi và thông điệp. | Gửi mã hợp lệ chưa có trong Catalog; kiểm tra kết quả đã thống nhất và trạng thái giỏ sau xử lý. |
| Sản phẩm ẩn hoặc không khả dụng | `IsHidden = true` hoặc trạng thái khác do B xác nhận | `ProductDto`, `ICatalogService`, `IStockReader` | Catalog cung cấp cờ ẩn. Chưa có cờ khả dụng tổng hợp cho Cart. | B chốt tiêu chí khả dụng và cách xử lý dòng đã có khi sản phẩm bị ẩn/hết hàng. | So sánh sản phẩm ẩn và hiện, gồm trường hợp đổi sang ẩn sau khi đã thêm. |
| Không có dòng tồn kho | Catalog có sản phẩm, kết quả `GetStockAsync` thiếu khóa | `IStockReader`, `ProductResponse`, `StockItem` | Reader bỏ khóa thiếu; Catalog HTTP hiển thị stock 0. | B xác nhận Cart coi thiếu khóa là 0, dữ liệu chưa sẵn sàng hay trạng thái khác. | Kiểm tra hai ca riêng: thiếu khóa và có khóa với số lượng 0. |
| Yêu cầu vượt tồn | Số lượng qua DTO validation nhưng lớn hơn tồn đọc được | `AddItemAsync`, `UpdateItemAsync`, `IStockReader` | DTO kiểm tra 1–99. Reader trả số lượng tại thời điểm đọc. | B chốt báo lỗi hay giới hạn, áp dụng khi thêm/sửa và so với số lượng yêu cầu hay tổng sau thao tác. | Test bằng tồn, vượt tồn một đơn vị và vượt do thêm lặp lại. Kiểm tra kết quả và giỏ theo quyết định. |
| Cập nhật số lượng | Giỏ của khách có dòng tương ứng, gửi số lượng mới | `UpdateCartItemRequest`, `UpdateItemAsync`, `CartDto` | DTO có khoảng 1–99 và method nhận `productId` riêng. DTO giỏ tính lại tổng từ các dòng trả về. | B chốt kiểm tra lại khả dụng/tồn. A phối hợp cách ghi nhất quán nếu nhiều thao tác cùng sửa một dòng. | Đổi số lượng ở dòng có sẵn, kiểm tra số lượng/subtotal, biên 1 và 99 và các giá trị ngoài khoảng. |
| Xóa sản phẩm khỏi giỏ | Dòng tương ứng tồn tại trong giỏ của khách | `RemoveItemAsync`, `GetCartAsync`, `CartDto` | Chữ ký xóa nhận `customerId`, `productId` và trả giỏ; `ClearAsync` là thao tác riêng. | B xác nhận cách xử lý nếu sản phẩm đã bị xóa/ẩn trong Catalog. A chốt cách giới hạn thao tác ghi theo chủ giỏ. | Xóa một dòng trong giỏ nhiều dòng, đọc lại và kiểm tra các dòng còn lại cùng số tổng. |
| Xóa sản phẩm không tồn tại | Dòng giỏ không có mã, hoặc dòng còn nhưng Catalog đã xóa sản phẩm | `RemoveItemAsync`, `ICatalogService` | Chữ ký chưa quy định kết quả khi thiếu dòng hoặc thiếu sản phẩm Catalog. | B chốt cách xử lý tham chiếu Catalog đã mất. C cần chốt với nhóm việc xóa lặp lại là no-op hay lỗi. | Tách ca thiếu dòng, Catalog trả `null` và gửi xóa lần hai; kiểm tra theo ngữ nghĩa đã chốt. |
| Hai lần cập nhật đồng thời | Hai request sửa cùng `(customerId, productId)` | `UpdateItemAsync`, `CartDto` | Chữ ký chưa có phiên bản hoặc ngữ nghĩa cạnh tranh. | A xác nhận cơ chế persistence và chính sách xử lý ghi chồng, phát hiện xung đột hoặc thử lại. B xác nhận ý nghĩa nếu tồn thay đổi trong lúc xử lý. | Dùng hai scope/kết nối, đồng bộ thời điểm ghi; đối chiếu các kết quả và trạng thái cuối theo chính sách đã chốt. |
| Giá thay đổi sau khi thêm | Catalog đổi `Price` sau khi giỏ đã có dòng | `ProductDto.Price`, `ICatalogService`, `CartItemDto.UnitPrice`, `CartDto` | DTO cộng theo `UnitPrice` đã nhận. Checkout hiện đọc lại giá Catalog khi dựng đơn. | B xác nhận nguồn giá hiển thị và thời điểm đọc lại. Nếu giữ giá snapshot, A xác nhận cách lưu. Chốt với D cách báo chênh lệch khi checkout. | Thêm ở giá P1, đổi Catalog thành P2, sau đó đọc/sửa giỏ và kiểm tra giá, subtotal theo chính sách đã chốt. |
| Chưa đăng nhập | Request không có phiên xác thực | `ICurrentUser.IsAuthenticated`, `ICurrentUser.Id`, các contract Cart | Identity cung cấp trạng thái xác thực; Cart chưa có endpoint hay policy đã áp dụng. | A xác nhận policy, role và cách dùng challenge/envelope chung cho Cart. | Test HTTP khi có controller: gửi request thiếu phiên, kiểm tra policy và đảm bảo thao tác giỏ không được thực thi. |
| Truy cập giỏ người khác | Hai Customer độc lập, người thứ nhất gửi dữ liệu nhằm nhắm tới giỏ người thứ hai | `ICurrentUser.Id`, `ICartService`, `ICartItemService` | Contract mutation ghi `customerId` lấy từ phiên xác thực. Chưa có enforcement runtime vì chưa có service/controller. | A xác nhận cách lấy ID từ phiên, phân quyền và ràng buộc truy vấn/ghi theo chủ giỏ. | Dùng hai phiên, thử đọc/thêm/sửa/xóa với ID bị giả mạo nếu API có nhận ID, rồi xác minh giỏ người kia không bị lộ hoặc thay đổi. |

### Câu hỏi đang chờ A

1. Sau `20261130084527_AddCatalogInventory`, điểm xuất phát và lệnh EF nào được nhóm dùng để tạo migration Cart từ snapshot mới nhất? Ai duyệt diff migration và snapshot?
2. Khi nhiều nhánh cùng thay đổi schema, nhóm chốt thứ tự tích hợp thế nào? Khi snapshot lệch, ai tạo lại migration từ base mới và xử lý ra sao nếu migration đã được áp dụng?
3. Nhóm dùng PostgreSQL thử nghiệm nào và xác minh những đường nâng cấp nào, chẳng hạn database rỗng và database đang ở `AddCatalogInventory`? Cần bằng chứng nào trước khi đưa migration vào PR?
4. Policy Customer/ownership và quy tắc ghi đồng thời nào cần dùng cho Cart? Có convention chung về transaction hoặc xử lý xung đột khi sửa cùng dòng không?

### Câu hỏi đang chờ B

1. Với sản phẩm thiếu, bị ẩn hoặc hết hàng, Cart cần xử lý thế nào khi thêm, sửa, đọc lại hoặc xóa một dòng đã có?
2. Thiếu khóa từ `IStockReader.GetStockAsync` có nghĩa là tồn 0 hay trạng thái khác? C có thể dùng reader này trực tiếp cho Cart không?
3. Khi yêu cầu vượt tồn, trả lỗi hay giới hạn số lượng? Có kiểm tra ở cả thêm và cập nhật không? Nếu thêm lại cùng mã, so với lượng thêm hay tổng số lượng sau thao tác?
4. Cart lấy ảnh từ nguồn nào? B muốn bổ sung `ImageUrl` vào `ProductDto`, cung cấp contract đọc khác, hay để FE lấy từ `ProductResponse`? Xử lý thế nào khi ảnh thiếu hoặc sản phẩm bị ẩn?
5. Giá hiển thị khi đọc/sửa giỏ lấy giá Catalog hiện tại hay giá tại thời điểm thêm? Khi giá đổi trước checkout, cần cung cấp thông tin gì cho C/D?

Tại thời điểm chuẩn bị ma trận, Ngày 2 chưa bắt đầu triển khai. Kết quả triển khai tiếp theo được ghi dưới đây.

## Triển khai liên tục Ngày 2–7

- Cart lưu một aggregate theo `CustomerId` và các dòng có khóa `(CustomerId, ProductId)`. `CartService` triển khai cả hai hợp đồng Cart trên cùng scope. C lấy ID từ `ICurrentUser` và dùng Catalog/Inventory qua Contracts. Thêm trùng cộng dồn, kiểm tra tồn theo tổng cuối và coi thiếu dòng tồn là 0 khi thêm/sửa. Xóa idempotent. Đọc lại giá Catalog khi dựng giỏ. Các quyết định này được áp dụng trong phạm vi Cart. Xung đột ghi trả `409` theo mẫu Ordering.
- EF sinh `20261130135207_AddCart` sau `AddCatalogInventory`. Script nâng cấp chỉ tạo `carts` và `cart_items`. `has-pending-model-changes` xác nhận snapshot khớp. Chưa áp migration lên PostgreSQL vì `127.0.0.1:5432` từ chối kết nối. SQLite đã kiểm tra ghi cạnh tranh và xóa dòng có lưu thật.
- Promotion đăng ký `IPromotionService` và chọn Strategy từ cấu hình `Promotion:Vouchers:<CODE>`. Khoản giảm cố định/phần trăm không vượt subtotal, FreeShip không vượt phí ship caller truyền. Voucher lỗi trả `422 voucherCode`, mã `MSE10002`. Không nạp mã voucher mặc định.
- CartPage dùng route `/cart`, shared `apiClient`, SWR và type từ OpenAPI thật. OpenAPI Development có `CartResponse` cho GET/POST/PUT/DELETE. Frontend hiển thị “Lỗi: hết hàng” khi nhận `MSE10001`. Chưa nối nút thêm trên màn Catalog để giữ phạm vi sở hữu của B.
- `dotnet build` và `dotnet test --no-build --no-restore` đạt **147/147 test**, gồm các ca Cart và Promotion mới. Build ghi nhận hai cảnh báo đã có `CS8631` và `EF1002`. Test boundary nằm trong suite. `npm run gen-api` và `npm run build` đạt, có route `/[locale]/cart`. `npm run lint` đạt với 0 lỗi và 196 cảnh báo. ESLint tập trung trên các tệp TS Cart, OpenAPI, route và header đã sửa chạy sạch. Chính sách kiểm thử và API ghi trong [API.md](cart-promotion/API.md) và [REVIEW.md](cart-promotion/REVIEW.md).
- Phần còn chờ tại thời điểm triển khai: E đăng ký `IShippingService` cho CheckoutFacade và chốt quote trước khi có đơn để bật preview/VoucherInput. B chốt nguồn ảnh và nối nút thêm ở Catalog UI. Chưa chạy browser E2E hoặc luồng checkout trên PostgreSQL thật.

</details>

## Đối chiếu mới nhất trên `cart-promotion`

Đối chiếu từ `d085ba4`. File tiến độ chung là `tien-do-full.md`. Các dòng tổng hợp liên quan nhiều thành viên vẫn phản ánh mốc báo cáo cũ.

| Công việc | Trạng thái trong tài liệu trước lượt này | Trạng thái thực tế | Việc cần làm |
| --- | --- | --- | --- |
| Cart CRUD, tồn kho, VariantId | CRUD có, phần tổng quan vẫn chờ Variant | Catalog và Inventory được gọi qua contract. SKU phân biệt theo cặp product/variant. Có test API và test ghi chồng. | Ảnh/SKU biến thể đọc từ Catalog. Ảnh sản phẩm đơn chưa có trong DTO Catalog dùng cho Cart. |
| Promotion, Decorator, Strategy, seed | Ghi mới có base class và chưa có dữ liệu demo | Voucher và FreeShip có Decorator, fixed/percentage có Strategy, Development hỗ trợ DEMO10 và DEMOSHIP. | Usage quota và ngày bắt đầu nằm ngoài phạm vi hiện tại. |
| Cart UI và preview | Chưa làm | Có CartPage, chọn SKU, tổng theo lựa chọn, preview toàn giỏ và bước xác nhận lại khi server thay đổi. | Checkout cần phiên bản giỏ để đóng khoảng đua sau lần kiểm tra. |
| Kho voucher Customer | Đã triển khai | Có endpoint list/claim/saved, role Customer và bảng lưu riêng. | Checkout giữ claim; wallet phản ánh trạng thái reserved/used. |
| OpenAPI | Có generator cục bộ | Schema sinh từ API Development. Type sinh ra được ignore theo convention repo, build sạch dùng DTO frontend như các feature hiện hữu. | Giữ schema và DTO đồng bộ khi đổi API. |
| Nối Checkout và Shipping | Đã tích hợp | Ordering reserve voucher cùng transaction tạo đơn, consume khi xác nhận và release khi hủy trước consume. | Còn kiểm chứng runtime trên PostgreSQL thật và chính sách payment failure/expiry. |

Selection mặc định chọn tất cả sau mỗi lần vào hoặc reload. Trong cùng phiên xem, lựa chọn được giữ theo SKU. SKU mới được chọn mặc định nhưng khi Cart đổi ngoài phiên, người dùng phải xác nhận trước khi preview hoặc checkout. SKU đã bị bỏ chọn vẫn bị bỏ chọn nếu xuất hiện lại trong cùng phiên xem.

Migration `AddCustomerVouchers` nối sau `AddCartAndPromotionVouchers`. Chi tiết endpoint và kiểm thử ở [API](cart-promotion/API.md) và [Review](cart-promotion/REVIEW.md).

Backend build và 180/180 test đạt, gồm test hợp đồng Cart, quyền Customer, claim lặp, cô lập dữ liệu theo khách và hiển thị claim đã dùng. Frontend build, `tsc --noEmit` và ESLint đạt với 0 lỗi, 198 cảnh báo. Browser regression Cart/Wallet đạt. PostgreSQL thử nghiệm nâng cấp giữ voucher cũ, snapshot khớp và tám lượt nhận đồng thời chỉ lưu một bản ghi. Browser tiếng Việt 390 px xác nhận voucher đã nhận vẫn hiện sau reload.

Bài smoke test qua HTTP trên PostgreSQL đã xác nhận thêm dồn hai lần, preview `DEMO10`, tạo đơn COD, đọc đơn và dọn giỏ trong luồng tuần tự.

Bộ browser chung đạt Admin 38/38 và Catalog 34/34. Auth đạt 24/25 vì một ca còn yêu cầu chữ “chào mừng” ở trang chủ Catalog. Assertion này nằm ngoài phạm vi C.

## Review PR #15

- Preview kiểm tra claim của Customer hiện tại và không ghi `UsedAt`. Tích hợp Checkout/Order/Payment hiện dùng contract giữ, consume và release theo Order ID; `UsedAt` chỉ được ghi khi đơn `Confirmed`. Xem [hướng dẫn tích hợp](cart-promotion/API.md#contract-nội-bộ-cho-developer-d).
- Header xuống dòng theo chiều rộng và giữ bộ chọn ngôn ngữ. Browser Cart/Wallet đăng nhập qua Identity thật, dữ liệu tách theo tài khoản test.
- Kiểm chứng PR #15 trên PostgreSQL 18.7 với `ecommerce_cart_pr15_test` và `ecommerce_cart_pr15_test_upgrade`. Migration cài mới/nâng cấp giữ claim cũ, snapshot khớp. Contract Promotion chịu được tám lần consume đồng thời cho cùng đơn và trả kết quả idempotent. Suite mặc định đạt 181/181.
- Production build sạch, TypeScript và ESLint đạt với 0 lỗi, 198 cảnh báo. Browser Cart và Wallet với PostgreSQL thật đạt. Wallet không tràn ngang tại 320, 360, 390, 430, 768 và 1280 px. API regression COD, MoMo Mock và Admin CRUD đạt. COD/MoMo được kiểm tra với đơn không voucher trong lúc chờ tích hợp của D.

## Tích hợp Customer Voucher Checkout (02/12)

- `CheckoutFacade` dùng `ReserveAsync` và lưu mã trên Order; transaction bao quanh reservation và lưu Order. Payment được khởi tạo sau khi transaction commit.
- `OrderService` consume cùng transaction với `Confirmed`, release cùng transaction với hủy đơn chưa consume; bù trừ khi khởi tạo payment lỗi cũng release voucher.
- Domain event được phát sau commit transaction; Checkout hiển thị lỗi voucher và trạng thái reserved/used/released.

### Hoàn thiện retry và transaction

- Checkout có voucher giữ claim, trừ kho và tạo Order trong cùng transaction. Retry cùng key phục hồi bước khởi tạo COD/MoMo Mock bằng Order ID và giá đã lưu nếu chưa có payment reference.
- Xác nhận hoặc hủy lặp cho đơn có voucher không consume/hoàn tồn lần hai. Checkout xóa preview cũ khi tính lại hoặc khi server từ chối voucher. Trang kết quả cập nhật trạng thái khi đơn còn Pending hoặc Paid.
- Callback Mock `paid=false` giữ nguyên trạng thái hiện tại. Chưa có tín hiệu thất bại cuối cùng từ gateway thật hoặc job hết hạn.
- PostgreSQL test riêng đã áp `AddOrderVoucherCode` và xác nhận snapshot khớp model. Kiểm thử HTTP xác nhận reserve/consume COD và MoMo Mock, checkout đồng thời cùng key, hai key tranh một claim, tám callback MoMo đồng thời, xác nhận/hủy lặp và rollback khi thiếu tồn.
- Đã scaffold migration `AddOrderVoucherCode`; chưa áp dụng migration lên database. Test mới kiểm tra SQLite, gồm lỗi lưu Order và callback MoMo lặp.
- Callback `Paid=false` và payment expiry chưa biểu diễn thất bại cuối cùng trong state machine; chưa tự release claim ở các trường hợp này.
