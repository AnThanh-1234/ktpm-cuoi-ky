# Tài liệu ôn vấn đáp phần D: Ordering và Payment

Tài liệu này giải thích phần D theo góc nhìn nghiệp vụ, kiến trúc, luồng chạy và kiểm thử. Dùng kèm với
[hướng dẫn chạy ngắn](./part-d-ordering-payment.md) và mã nguồn được dẫn liên kết trong từng mục.

> **Phạm vi hiện tại:** phần D triển khai nghiệp vụ đơn hàng/thanh toán, checkout/result, voucher preview UI (ẩn mặc định),
> danh sách và chi tiết đơn. Checkout với toàn bộ module thật cần kiểm thử sau khi các hợp đồng liên quan được
> tích hợp; phần 10 ghi rõ các PR còn chờ.

## 1. Cách giới thiệu trong khoảng một phút

> “Phần D phụ trách Ordering và Payment trong một ứng dụng thương mại điện tử dạng modular monolith. Customer
> checkout tạo một Order aggregate có các OrderLine lưu snapshot tên, giá và seller. `CheckoutFacade` điều
> phối Cart, Catalog, Shipping, Promotion, Inventory, Payment và lưu dữ liệu; các module giao tiếp qua
> interface trong Contracts thay vì phụ thuộc trực tiếp vào entity nội bộ. Trạng thái đơn được kiểm soát
> bằng State pattern. Payment dùng provider Strategy; provider chung có Template Method, còn Momo hiện là
> adapter mô phỏng. Controller phân quyền theo Customer/Seller/Admin, còn test dùng fake collaborator để
> kiểm tra luồng khi các module nhóm chưa tích hợp xong.”

## 2. Nghiệp vụ và mô hình đơn hàng

### Vai trò

- **Customer:** checkout, xem danh sách/chi tiết đơn của mình, hủy đơn còn `Pending`.
- **Seller:** xem đơn có mặt hàng của mình; chỉ chuyển trạng thái nếu mọi dòng hàng trong đơn thuộc Seller đó.
- **Admin:** xem mọi đơn và thực hiện các chuyển trạng thái được State machine cho phép.
- **Payment callback:** nhận thông báo thanh toán từ provider. Callback Momo hiện chỉ mô phỏng, không dùng
  để thu tiền thật.

### Order và OrderLine

- `Order` là **Aggregate Root**, nắm trạng thái, tổng tiền và tập hợp các dòng hàng.
- `OrderLine` lưu `ProductId`, `SellerId`, tên sản phẩm, giá tại thời điểm mua và số lượng.
- Biến thể và các cột variant thuộc phần B; migration của D không tạo lại các cột đó để tránh xung đột khi
  PR #7 được tích hợp.
- Tên/giá được lưu thành **snapshot** để hóa đơn cũ không thay đổi khi sản phẩm được sửa sau này.
- Công thức tổng tiền:

  ```text
  Subtotal          = tổng(UnitPrice * Quantity)
  Total             = Subtotal + ShippingFee - ItemsDiscount - ShippingDiscount
  ```

- `OrderStatus` được lưu trong PostgreSQL dưới dạng chuỗi để dễ đọc, ít phụ thuộc vào thứ tự số của enum.

### State machine

```text
COD:  Pending --Confirm--> Confirmed --Ship--> Shipping --Deliver--> Delivered
Momo: Pending --Pay-----> Paid --Confirm--> Confirmed
Pending --Cancel--> Cancelled
```

Chuyển trạng thái không hợp lệ sẽ trả lỗi thay vì gán tùy ý. Ví dụ: `Delivered` không thể hủy; Momo `Pending`
chưa thanh toán không thể xác nhận, và `Pending` không thể chuyển thẳng sang `Shipping`. Đơn tổng tiền bằng 0
được checkout đánh dấu `Paid` mà không gọi cổng thanh toán. Các hành động được khai báo trong
[OrderState.cs](../backend/src/Ecommerce.Api/Modules/Ordering/States/OrderState.cs), còn entity gọi State
thay vì tự viết điều kiện ở từng controller.

## 3. Cấu trúc code cần nhớ

| Thành phần | Trách nhiệm |
| --- | --- |
| [OrderingContracts.cs](../backend/src/Ecommerce.Api/Modules/Ordering/Contracts/OrderingContracts.cs) | DTO, enum trạng thái, domain events và interface giao tiếp giữa module |
| [Order.cs](../backend/src/Ecommerce.Api/Modules/Ordering/Entities/Order.cs) | Aggregate `Order`, entity con `OrderLine`, quy tắc miền và phát event |
| [OrderState.cs](../backend/src/Ecommerce.Api/Modules/Ordering/States/OrderState.cs) | Cho phép/từ chối hành động theo trạng thái hiện tại |
| [CheckoutFacade.cs](../backend/src/Ecommerce.Api/Modules/Ordering/Services/CheckoutFacade.cs) | Điều phối use case checkout từ đầu đến cuối |
| [OrderService.cs](../backend/src/Ecommerce.Api/Modules/Ordering/Services/OrderService.cs) | Truy vấn theo quyền, hủy đơn, chuyển trạng thái, xử lý thanh toán thành công |
| [OrderMapper.cs](../backend/src/Ecommerce.Api/Modules/Ordering/Services/OrderMapper.cs) | Chuyển entity thành DTO; giới hạn dòng hàng và subtotal mà Seller được xem |
| [OrdersController.cs](../backend/src/Ecommerce.Api/Modules/Ordering/Controllers/OrdersController.cs) | HTTP endpoints cho Customer/Seller/Admin; gọi service, không chứa nghiệp vụ chính |
| [OrderConfiguration.cs](../backend/src/Ecommerce.Api/Modules/Ordering/Persistence/OrderConfiguration.cs) | EF Core mapping, precision, index, quan hệ và concurrency token |
| [PaymentContracts.cs](../backend/src/Ecommerce.Api/Modules/Payment/Contracts/PaymentContracts.cs) | Payment request/result, provider interface và interface callback |
| [PaymentService.cs](../backend/src/Ecommerce.Api/Modules/Payment/Services/PaymentService.cs) | Chọn provider theo mã phương thức và điều phối callback |
| [PaymentProviderBase.cs](../backend/src/Ecommerce.Api/Modules/Payment/Providers/PaymentProviderBase.cs) | Quy trình chung tạo thanh toán theo Template Method |
| [CodProvider.cs](../backend/src/Ecommerce.Api/Modules/Payment/Providers/CodProvider.cs) | Provider COD |
| [MomoProvider.cs](../backend/src/Ecommerce.Api/Modules/Payment/Providers/MomoProvider.cs) | Adapter Momo mock dành cho demo |
| [PaymentCallbacksController.cs](../backend/src/Ecommerce.Api/Modules/Payment/Controllers/PaymentCallbacksController.cs) | Endpoint nhận callback payment |
| [OrderingModule.cs](../backend/src/Ecommerce.Api/Modules/Ordering/OrderingModule.cs) | Đăng ký service phần D vào DI container |
| [20261130020347_AddOrdering.cs](../backend/src/Ecommerce.Api/Migrations/20261130020347_AddOrdering.cs) | Migration tạo bảng Order và OrderLine |
| [20261201025253_AddOrderTrackingAndIdempotency.cs](../backend/src/Ecommerce.Api/Migrations/20261201025253_AddOrderTrackingAndIdempotency.cs) | TrackingId và Idempotency-Key |
| [checkout/page.tsx](../frontend/src/app/%5Blocale%5D/%28main%29/checkout/page.tsx) | Form checkout, preview voucher theo feature flag, idempotency key |
| [result/[id]/page.tsx](../frontend/src/app/%5Blocale%5D/%28main%29/checkout/result/%5Bid%5D/page.tsx) | Trang kết quả và thao tác giả lập Momo trong dev/mock |
| [orders/page.tsx](../frontend/src/app/%5Blocale%5D/%28main%29/orders/page.tsx) | Danh sách đơn của Customer |
| [orders/[id]/page.tsx](../frontend/src/app/%5Blocale%5D/%28main%29/orders/%5Bid%5D/page.tsx) | Chi tiết đơn và thao tác hủy Pending |
| [OrderingPaymentTests.cs](../backend/tests/Ecommerce.Tests/Unit/OrderingPaymentTests.cs) | Test nghiệp vụ với EF InMemory và fake services |
| [OrderingE2ETests.cs](../backend/tests/Ecommerce.Tests/E2E/OrderingE2ETests.cs) | Test HTTP pipeline với fake module collaborators |

Sơ đồ 4+1/process view với trình tự checkout, callback, cancellation và tracking được mô tả trong
[part-d-process-view.md](./part-d-process-view.md).

## 4. Luồng checkout chi tiết

Điểm vào là `POST /orders/checkout`, chỉ Customer được gọi. Controller lấy `customerId` từ người dùng đã xác
thực; không nhận `CustomerId` do client tự gửi. Controller chuyển request cho `ICheckoutService`, phần thực
thiện là `CheckoutFacade`.

1. **Kiểm tra phương thức:** chỉ chấp nhận `cod` hoặc `momo`.
2. **Chống gửi lặp:** tìm đơn hiện có theo Customer + header `Idempotency-Key`; nếu có thì trả lại order cũ,
   không giữ kho lần nữa. Khóa không hợp lệ bị từ chối. Backend coi key là định danh của ý định mua và không
   so sánh payload; client phải tạo key mới khi đổi dữ liệu checkout.
3. **Đọc giỏ:** lấy giỏ của Customer từ `ICartService`; giỏ rỗng bị từ chối.
4. **Đọc lại Catalog:** không tin tên/giá do client gửi. Lấy sản phẩm hiện hành từ `ICatalogService`, từ chối
   sản phẩm không tồn tại/đang ẩn hoặc số lượng không hợp lệ.
5. **Tạo snapshot:** dựng `OrderLine` từ thông tin sản phẩm hiện hành, rồi tính subtotal. Biến thể không
   được lưu trong module D; phần B sở hữu hợp đồng và schema cho biến thể.
6. **Tính giao hàng/khuyến mãi:** gọi Shipping để lấy phí, Promotion để tính giảm giá. Kiểm tra các giá trị
   giảm không âm và không vượt quá phần tiền tương ứng.
7. **Giữ tồn kho:** gọi `TryReserveAsync`. Nếu không đủ hàng thì dừng trước khi tạo đơn.
8. **Lưu Order:** thêm aggregate vào `AppDbContext`, lưu Order và OrderLine.
9. **Tạo thanh toán:** nếu tổng tiền dương, `IPaymentService` chọn provider; nếu bằng 0 thì bỏ qua provider,
   đánh dấu Paid với reference `NO_PAYMENT_REQUIRED`.
10. **Lưu thanh toán:** ghi kết quả provider/settlement thành công vào database.
11. **Phát sự kiện:** sau khi payment result đã commit, gọi `MarkPlaced()` để phát `OrderPlacedEvent` trong
    một lần SaveChanges riêng; interceptor publish sau commit.
12. **Dọn giỏ:** chỉ xóa giỏ sau khi lưu đơn và thiết lập thanh toán thành công.
13. **Trả response:** DTO của đơn cùng payment URL/reference (nếu có).

Nếu lưu Order thất bại sau khi reserve kho, facade cố gọi `ReleaseAsync`. Nếu thiết lập thanh toán thất bại sau
khi đã lưu Order, facade hủy đơn và hoàn kho. Đây là **compensation** cho các bước đã xảy ra; nó không phải
distributed transaction giữa PostgreSQL và các hệ thống ngoài. Nếu cả thao tác chính lẫn compensation cùng
thất bại, lỗi được ghi log và ném `AggregateException`, không giả vờ thành công.

Khi hủy đơn, code gọi `ReleaseAsync` trước khi lưu `Cancelled`. Nếu release báo lỗi, trạng thái trong DB vẫn
Pending để có thể thử lại; nếu lưu trạng thái hủy thất bại sau khi release thành công, code thử reserve lại
kho. Tính đúng đắn cuối cùng còn phụ thuộc Inventory triển khai thao tác release/reserve nguyên tử hoặc có
idempotency phù hợp.

## 5. Payment và callback

### COD

- `CodProvider` tạo reference nội bộ, không có payment URL.
- Đơn bắt đầu `Pending`; COD **không** tự chuyển sang `Paid`.
- Seller/Admin có thể xác nhận đơn theo State machine.

### Momo mock

- `MomoProvider` hiện trả URL dạng `mock://momo/pay/...` và reference giả.
- Đơn ban đầu `Pending`; callback hợp lệ báo đã thanh toán thì `OrderService.MarkPaidAsync` chuyển thành `Paid`.
- Callback mock chỉ được bật khi môi trường Development và `AppMode=Mock`.
- Callback lặp lại cùng order/reference không được coi như một lần thanh toán mới. Service kiểm tra trạng thái
  đã Paid và xử lý xung đột concurrency bằng cách reload rồi xác định callback đã được áp dụng hay chưa.
- Callback demo **không xác minh chữ ký, amount hoặc currency của Momo**. Endpoint là anonymous trong môi trường
  Development để phục vụ demo; tuyệt đối không bật callback mock khi nhận tiền thật.

### Vì sao Payment không sửa trực tiếp Order?

Payment gọi `IOrderPaymentService` trong Ordering Contracts để báo “đơn này đã thanh toán”. Payment không
phụ thuộc vào `Order` entity hoặc truy cập trực tiếp `DbContext` của Ordering. Hợp đồng này giảm coupling và
giữ quy tắc thay đổi trạng thái trong module sở hữu Order.

## 6. API, quyền và dữ liệu

| Endpoint | Quyền | Hành vi |
| --- | --- | --- |
| `POST /orders/checkout` | Customer | Checkout COD/Momo |
| `GET /orders?page=1&take=20` | Customer | Chỉ liệt kê đơn của user đang đăng nhập |
| `GET /orders/{id}` | Customer | Chỉ xem đơn của chính mình |
| `POST /orders/{id}/cancel` | Customer | Hủy đơn Pending và yêu cầu hoàn kho |
| `GET /seller/orders` | Seller | Chỉ thấy đơn có dòng hàng của mình; response chỉ chứa dòng hàng của mình |
| `POST /seller/orders/{id}/status` | Seller | Chuyển trạng thái nếu toàn bộ dòng hàng thuộc Seller đó |
| `GET /admin/orders` | Admin | Danh sách toàn bộ đơn |
| `POST /admin/orders/{id}/status` | Admin | Chuyển trạng thái hợp lệ |
| `POST /payments/{method}/callback` | Callback demo | Xác thực dữ liệu theo provider mock rồi cập nhật thanh toán |

Backend mới là nơi thực thi quyền; ẩn route ở frontend chỉ hỗ trợ UX, không phải bảo mật. Customer truy cập
đơn của người khác nhận `404` để không tiết lộ đơn đó có tồn tại hay không. Seller không được xem dòng hàng
của shop khác và không được cập nhật một đơn nhiều Seller.

## 7. Design pattern và cách phân biệt khi vấn đáp

### Facade — `CheckoutFacade`

Facade cung cấp một thao tác cấp cao `CheckoutAsync` và che thứ tự phối hợp nhiều subsystem. Controller chỉ
gọi một interface; nó không cần biết thứ tự lấy giỏ, xác minh Catalog, tính phí, reserve kho hay tạo payment.

**Lợi ích:** controller mỏng, use case dễ test bằng fake collaborators, thứ tự nghiệp vụ tập trung tại một nơi.

### State — `OrderState`

Hành vi phụ thuộc trạng thái hiện tại của Order. Mỗi state cho phép một số hành động; hành động còn lại trả
lỗi chuyển trạng thái. Khác với một `if` rải trong controller, quy tắc nằm gần domain model và dùng chung cho
Customer/Seller/Admin.

### Strategy — `IPaymentProvider`

COD và Momo là các cách tạo/xác thực thanh toán khác nhau, cùng triển khai `IPaymentProvider`. `PaymentService`
chọn strategy theo `Code` (`cod`, `momo`). Thêm provider mới có thể mở rộng bằng implementation mới và đăng ký
DI, thay vì viết một nhánh xử lý dài trong controller.

### Template Method — `PaymentProviderBase`

Lớp base cố định thuật toán:

```text
Validate -> BuildRequest -> SendAsync -> ToResult
```

Subclass ghi đè các bước thay đổi. Strategy trả lời “chọn thuật toán/provider nào”; Template Method trả lời
“các provider tuân theo skeleton xử lý nào”.

### Adapter — `MomoProvider`

Provider là lớp biên chuyển mô hình `PaymentRequest` nội bộ sang giao tiếp provider và ánh xạ kết quả/callback
về `PaymentResult`/`CallbackResult` của hệ thống. Trong repo hiện tại phần gửi và callback là mock; khi tích hợp
Momo thật cần thay bằng protocol, chữ ký và mapping thật.

### Observer / Domain Event — `Order` và `DomainEventInterceptor`

Aggregate phát `OrderPlacedEvent`, `OrderConfirmedEvent`, `OrderCancelledEvent` hoặc
`PaymentSucceededEvent`. `DomainEventInterceptor` gom event khi `SaveChanges` và publish sau khi lưu thành
công; handler có thể làm notification/shipping mà không nhồi vào controller.

**Giới hạn cần nêu:** event bus hiện là in-memory, không phải message broker bền vững. Production cần cân nhắc
Outbox để không mất event giữa commit database và publish.

### Modular Monolith, Contracts và Dependency Injection

Các module cùng chạy trong một API process nhưng chia ranh giới theo nghiệp vụ. Ordering chỉ gọi Cart/Catalog/
Inventory/Shipping/Promotion qua Contracts. `Program.cs` gọi `AddXxxModule`, từng module đăng ký implementation
với DI. Đây là cách giữ coupling thấp mà chưa cần microservices.

**Không nên khẳng định có Repository pattern riêng:** code dùng trực tiếp EF Core `AppDbContext`; không có
repository tự viết cho Order trong phần D.

## 8. PostgreSQL, concurrency và sự kiện

- `OrderConfiguration` cấu hình khóa, độ dài, precision tiền tệ, index theo Customer/CreatedAt và
  unique index theo Customer/IdempotencyKey, cùng quan hệ
  cascade Order -> OrderLine.
- `Order` lưu IdempotencyKey và TrackingId; `OrderLine` lưu snapshot sản phẩm, giá, seller và số lượng.
- Tiền dùng `decimal` với precision `(18,2)`, không dùng floating point cho phép tính tiền.
- `Version` được cấu hình là concurrency token. Khi hai thao tác ghi cùng lúc, EF có thể phát hiện
  `DbUpdateConcurrencyException`; code trả conflict hoặc reload để xử lý callback idempotent.
- Callback trùng hoặc reference khác sau khi đơn đã Paid không thay đổi đơn; callback đến sau khi hủy được log
  để đối soát và trả thành công để tránh retry vô hạn. Callback của phương thức không khớp Order bị bỏ qua.
- `DateTimeOffset` giữ thông tin offset cho thời điểm tạo/cập nhật.
- `Order` là aggregate root; `OrderLine` được lưu cùng aggregate, không cho controller ghi trực tiếp entity.
- Domain event được publish sau SaveChanges. Vì event bus trong bộ nhớ không có durable delivery, không nên
  mô tả đây là exactly-once hoặc message broker production.

## 9. Chạy ứng dụng trên Windows

### A. PostgreSQL và database

1. Kiểm tra Windows service `postgresql-x64-18` đang Running (mở `services.msc` nếu cần).
2. Mở pgAdmin 4, kết nối local PostgreSQL trên `localhost:5432`.
3. Nếu chưa có database, tạo database rỗng tên `ecommerce`, owner `postgres`.
4. **Không import SQL vào XAMPP/phpMyAdmin.** XAMPP quản lý MariaDB/MySQL; project dùng PostgreSQL. API sẽ
   áp dụng EF migrations để tạo schema trong `ecommerce`.

### B. Backend API

Mở PowerShell terminal thứ nhất:

```powershell
cd C:\Users\ADMIN\Desktop\School\ktpm-cuoi-ky\backend
dotnet nuget list source
dotnet restore --source https://api.nuget.org/v3/index.json
```

Nếu `dotnet nuget list source` báo chưa có source, thêm NuGet.org một lần:

```powershell
dotnet nuget add source https://api.nuget.org/v3/index.json --name nuget.org
```

Lưu connection string vào User Secrets. Chạy nguyên khối dưới đây; mật khẩu được nhập dạng ẩn, không gửi mật
khẩu qua chat:

```powershell
$secure = Read-Host "PostgreSQL password" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    $connectionString = "Host=localhost;Port=5432;Database=ecommerce;Username=postgres;Password=$password"
    dotnet user-secrets set "ConnectionStrings:Default" $connectionString --project src/Ecommerce.Api
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    Remove-Variable secure,password,connectionString,bstr -ErrorAction SilentlyContinue
}
```

Chạy kiểm thử (không bắt buộc PostgreSQL vì tests dùng InMemory/fake services), rồi chạy API:

```powershell
dotnet test --no-restore
dotnet run --project src\Ecommerce.Api
```

Giữ terminal API mở. Launch profile Development dùng `http://localhost:5119`. Kiểm tra:

- Health: `http://localhost:5119/health`
- OpenAPI: `http://localhost:5119/openapi/v1.json`

### C. Frontend

Mở terminal thứ hai. Nếu `npm` chưa được nhận diện trong terminal cũ, thêm thư mục Node đã cài vào PATH của
terminal hiện tại:

```powershell
$env:Path = "$env:LOCALAPPDATA\Programs\nodejs;$env:Path"
node --version
npm --version
```

Sau đó chạy:

```powershell
cd C:\Users\ADMIN\Desktop\School\ktpm-cuoi-ky\frontend
npm install
if (-not (Test-Path .env.development)) { Copy-Item .env.development.example .env.development }
npm run dev
```

Giữ terminal frontend mở; web ở `http://localhost:4000`. `npm install` chỉ cần chạy lại khi dependencies đổi.
Nếu PATH vẫn không nhận ở các terminal mới, đóng toàn bộ VS Code rồi mở lại để nạp User PATH.

### D. Đăng nhập và thao tác

- Tài khoản Admin seed **chỉ dành cho Development**: `admin@shop.local` / `Admin@123456`.
- Đăng ký Customer bằng nút **Đăng ký**; ứng dụng đăng nhập ngay sau khi đăng ký thành công.
- Customer vào `/orders` để xem đơn và `/checkout` để nhập địa chỉ, xem trước voucher (chỉ khi bật feature flag
  sau khi Promotion được tích hợp),
chọn COD/Momo. Sau khi checkout sẽ tới `/checkout/result/{id}`; Momo mock có nút giả lập thành công trong
Development + `NEXT_PUBLIC_APP_MODE=Mock`.
- Seller có thể tự đăng ký bằng API theo contract, nhưng màn hình đăng ký hiện tại chủ yếu phục vụ Customer.
- Không dùng tài khoản/mật khẩu seed này ở môi trường production.

### E. Kiểm thử

Từ thư mục `backend`:

```powershell
dotnet test --no-restore
dotnet test --no-restore --filter "FullyQualifiedName~OrderingPaymentTests"
dotnet test --no-restore --filter "FullyQualifiedName~OrderingE2ETests"
```

`OrderingPaymentTests` kiểm tra COD, callback Momo lặp lại, hủy Pending/hoàn kho, idempotency và quyền Seller.
E2E tests kiểm tra HTTP/OpenAPI, checkout retry cùng key, callback trùng, hủy/hoàn kho và quyền dữ liệu.
Các tests thay Cart/Catalog/Inventory/Shipping/Promotion bằng fake; vì vậy test pass chứng minh luồng D với
hợp đồng giả lập, **không chứng minh các module nhóm đã tích hợp**. Có request mẫu trong
[Ordering.http](../backend/src/Ecommerce.Api/Ordering.http).

## 10. Giới hạn tích hợp hiện tại — cần nói rõ khi demo

Inventory và Shipping/Notification đã có service trong baseline hiện tại. Tuy nhiên, Cart/Promotion (PR #8)
và Seller Orders/variant contracts (PR #7) vẫn cần merge và thống nhất trước khi chạy E2E toàn bộ bằng module
thật. Vì vậy:

- Unit/E2E test D thay Cart/Catalog/Inventory/Shipping/Promotion bằng fake; chúng không chứng minh checkout
  toàn luồng hoặc voucher preview đã tích hợp với service thật.
- E2E checkout cũng xác nhận `OrderPlacedEvent` thực sự tạo notification `order_placed`, không chỉ kiểm tra
  event được gom trong aggregate.
- Checkout gửi `Idempotency-Key` để cùng lần thử không tạo Order/trừ kho lần thứ hai. Nếu order gắn với key
  đã bị hủy, server trả Conflict; bắt đầu một intent mới cần key mới. Backend không so sánh nội dung khi key
  cũ được gửi lại, vì vậy đổi địa chỉ/phương thức/voucher cũng phải tạo key mới.
- OrderLine của D không chứa variant fields; phần B sở hữu biến thể và migration tương ứng. Giữ migration D
  độc lập để khi ghép PR #7 không tạo lại cột trùng tên.
- `OrderConfirmedShipmentHandler` lưu mã vận đơn vào Order; kiểm tra API `GET /orders/{id}` sau khi Shipping
  handler đã xử lý event.
- Momo là `mock://`, callback không có chữ ký. Không dùng để nhận thanh toán thật.
- Callback mock chỉ chạy trong Development + `AppMode=Mock`; frontend chỉ hiện nút giả lập trong Development
  + `NEXT_PUBLIC_APP_MODE=Mock`.

## 11. Câu hỏi vấn đáp thường gặp

### “Tại sao dùng Facade cho checkout?”

Vì checkout điều phối nhiều subsystem và có thứ tự phụ thuộc. Facade giữ orchestration tại một use case, giúp
controller mỏng và test được bằng cách thay dependency qua interface.

### “Vì sao OrderLine lưu tên và giá sản phẩm?”

Đây là snapshot theo thời điểm mua. Nếu Catalog cập nhật giá/tên, lịch sử đơn và tổng tiền cũ vẫn chính xác.

### “State khác Strategy thế nào?”

State chọn hành vi dựa trên trạng thái hiện tại của cùng một Order, ví dụ Pending có thể Cancel. Strategy chọn
thuật toán thay thế được theo cấu hình/request, ví dụ provider `cod` hay `momo`.

### “Template Method khác Strategy thế nào?”

Template Method đóng khung thứ tự các bước xử lý thanh toán chung. Strategy chọn provider cụ thể; mỗi provider
được gọi trong skeleton chung đó.

### “Callback lặp lại có tạo thanh toán hai lần không?”

Callback không gọi cổng thanh toán lại. `MarkPaidAsync` kiểm tra trạng thái/reference hiện có; nếu gặp xung
đột optimistic concurrency thì reload và nhận biết lần gọi trước đã áp dụng. Đây là idempotency ở logic cập
nhật trạng thái, không phải cam kết exactly-once của hệ thống mạng.

### “Nếu reserve kho xong nhưng lưu đơn/thanh toán lỗi thì sao?”

Facade gọi `ReleaseAsync` để bù trừ. Nếu payment setup lỗi sau khi Order đã lưu, facade hủy Order rồi hoàn kho.
Nếu compensation cũng lỗi, ghi log và ném lỗi tổng hợp để không che mất tình trạng dữ liệu cần xử lý.

### “Seller có thể thấy toàn bộ đơn hàng nhiều shop không?”

Không. Seller chỉ thấy dòng hàng của mình và subtotal riêng. Vì state hiện lưu ở cấp toàn Order, Seller chỉ
được chuyển trạng thái khi toàn bộ dòng hàng thuộc shop đó; Admin xử lý đơn trộn Seller.

### “Event chạy trước hay sau khi lưu?”

`DomainEventInterceptor` lấy event trước SaveChanges nhưng chỉ publish sau khi SaveChanges thành công. Nếu lưu
thất bại, event pending được xóa. Event bus hiện in-memory; hệ thống lớn hơn cần Outbox để tăng độ bền.

### “Tại sao không dùng một transaction cho toàn bộ checkout?”

PostgreSQL có thể transaction dữ liệu cục bộ, nhưng Cart/Inventory/Payment có thể là subsystem riêng hoặc dịch
vụ ngoài, không cùng transaction DB. Vì vậy luồng dùng reserve và compensation; nếu phát triển production,
cần thiết kế saga/outbox và quy tắc retry rõ ràng.

### “Làm sao đảm bảo người dùng không đọc đơn của người khác?”

Backend lấy identity đã xác thực, lọc query bằng CustomerId; truy cập sai chủ sở hữu trả NotFound. Frontend
guard chỉ bổ trợ hiển thị, không thay Authorization ở API.

### “Test hiện tại chứng minh điều gì?”

Unit/E2E tests chứng minh logic D và HTTP contract với collaborator fake. Chúng không chứng minh Catalog/Cart/
Inventory/Shipping/Promotion thật đã hoàn thành hoặc tích hợp đúng.

## 12. Bản tóm tắt cuối buổi

Nhớ 5 ý chính:

1. **Facade** điều phối checkout và replay theo idempotency key.
2. **Order aggregate + snapshot** giữ tính nhất quán lịch sử đơn.
3. **State** bảo vệ chuyển trạng thái hợp lệ.
4. **Strategy + Template Method + Adapter** tổ chức provider thanh toán; Momo hiện mock.
5. **Authorization + collaborator contracts** giữ ranh giới module; checkout E2E với mọi module thật chờ PR
   #7/#8 merge và các hợp đồng được thống nhất.
