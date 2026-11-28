# **Kế hoạch triển khai C\# (.NET): cấu trúc, phân công, task**

Nov 28, 2026 · @thanh

Bản rút gọn làm trong 1 tuần (T7 28/11 – T6 04/12): chỉ demo luồng đặt hàng COD, thanh toán online chỉ làm 1 adapter (Momo), không tích hợp vận chuyển thật. Phạm vi cắt giảm ở mục 9\. Giữ đủ 3 vai trò: Customer, Seller, Admin.

## **1\. Công nghệ chốt cho C\#/.NET**

Dùng .NET 10 (LTS, hỗ trợ đến tháng 11/2028); .NET 8 và 9 đã hết hỗ trợ ngày 10/11/2026 ([nguồn](https://devblogs.microsoft.com/dotnet/dotnet-8-9-end-of-support/)).

| Hạng mục | Chọn | Thay cho (bản Python) |
| :---- | :---- | :---- |
| Web API | ASP.NET Core Web API, 1 project, mỗi module 1 thư mục | FastAPI router |
| ORM / DB | EF Core \+ PostgreSQL (Npgsql) | SQLAlchemy |
| Trừ kho nguyên tử | ExecuteUpdateAsync (UPDATE ... WHERE stock \>= n) | UPDATE có điều kiện |
| EventBus | Tự viết IEventBus \+ IEventHandler\<T\>, resolve qua DI; phát event sau commit bằng SaveChangesInterceptor | EventBus Python |
| Auth | JWT Bearer \+ BCrypt.Net-Next, phân quyền theo vai trò Customer/Seller/Admin | python-jose \+ passlib |
| Kiểm tra ranh giới module | NetArchTest trong project Ecommerce.Tests | import-linter |
| Test | xUnit \+ WebApplicationFactory (e2e) | pytest |
| Hợp đồng API cho FE | OpenAPI → openapi-typescript sinh type | Pydantic schema |
| FE (source riêng `frontend/`) | Next.js 16 App Router \+ TypeScript, MUI, Redux Toolkit, next-intl (vi/en), axios \+ react-hook-form; base lấy từ ssr-user | React \+ Vite |
| Lỗi và form lỗi | FE: `shared/api-client.ts`, `shared/error-handler.ts` (giữ nguyên từ base). BE: `ApiException`, `ValidationFilter` (422 theo trường), mã `MSExxxxx` dùng chung hai phía (xem README) | ProblemDetails |

Không dùng MediatR và FluentAssertions v8 vì đã chuyển sang giấy phép thương mại; tự viết EventBus còn thể hiện được Observer rõ hơn.

Giả định cần nhóm xác nhận: 1 project \+ NetArchTest thay vì tách nhiều project. Repo gồm hai source tách biệt: `backend/` (.NET) và `frontend/` (Next.js); hợp đồng lỗi dùng chung ghi trong README.

## **2\. Cấu trúc thư mục backend**

Mỗi module có thư mục Contracts công khai (interface, DTO, event); mọi thứ còn lại là internal. Module này chỉ được tham chiếu Contracts của module khác, NetArchTest sẽ fail build nếu vi phạm.

Ecommerce.sln  
├─ src/Ecommerce.Api/  
│  ├─ Program.cs                      \# DI, middleware, đăng ký module (A)  
│  ├─ appsettings.json                \# APP\_MODE \= Mock (Sandbox/Production để mở rộng sau)  
│  ├─ Common/  
│  │  ├─ Events/                      \# DomainEvent, IEventBus, InMemoryEventBus (A)  
│  │  ├─ Persistence/                 \# AppDbContext, DomainEventInterceptor (A)  
│  │  └─ Errors/                      \# DomainException, ProblemDetails mapper (A)  
│  ├─ Modules/  
│  │  ├─ Identity/       (A)  Contracts/ Controllers/ Services/ Entities/ Persistence/  
│  │  ├─ Catalog/        (B)  Contracts/ Controllers/ Services/ Entities/ Composite/  
│  │  ├─ Inventory/      (B)  Contracts/ Services/ Entities/  
│  │  ├─ Cart/           (C)  Contracts/ Controllers/ Services/ Entities/  
│  │  ├─ Promotion/      (C)  Contracts/ Services/ Decorators/ Strategies/  
│  │  ├─ Ordering/       (D)  Contracts/ Controllers/ Services/ Entities/ States/ CheckoutFacade.cs  
│  │  ├─ Payment/        (D)  Contracts/ Controllers/ Providers/ (Base, Cod, Momo) Webhooks/  
│  │  ├─ Shipping/       (E)  Contracts/ Providers/ (MockCarrier) Strategies/ (FixedFee, Express)  
│  │  └─ Notification/   (E)  Contracts/ Channels/ (InApp, Log) Messages/ Handlers/  
│  └─ Integration/                    \# IIntegrationKit, chỉ có MockIntegrationKit (E)  
└─ tests/Ecommerce.Tests/  
   ├─ Architecture/                   \# NetArchTest: boundary rules (A)  
   ├─ Unit/                           \# theo module, người sở hữu module viết  
   └─ E2E/                            \# đặt hàng COD và online, callback trùng, hủy đơn (D)  
Chữ trong ngoặc là người sở hữu (A–E), khớp bảng phân công ở mục 4\.

## **3\. Cấu trúc thư mục frontend**

Source riêng `frontend/` (Next.js App Router), mỗi trang là một thư mục theo mẫu của base ssr-user: `page.tsx` (giao diện), `_use-<tên>.ts` (logic, gọi API, validate), `_styles.ts`, `_interface.ts`, `index.ts`. Mỗi người sở hữu các thư mục route của mình nên không đụng file nhau. Dùng chung qua `src/shared` và `src/components`.

frontend/  
├─ src/proxy.ts                      \# chặn route private, chuyển ngôn ngữ (A)  
├─ src/app/routes.ts                 \# khai báo route, isPrivate/isAuth (mỗi người thêm route của mình)  
├─ src/app/\[locale\]/(main)/  
│  ├─ login, register   (A)          \# mẫu form \+ lỗi 422 theo trường  
│  ├─ (home), products, product/\[id\]  (B)   \# danh mục, chi tiết  
│  ├─ seller/\*                (B)    \# quản lý sản phẩm, đơn của shop  
│  ├─ cart                    (C)  
│  ├─ checkout, orders/\*      (D)  
│  └─ admin/\*                 (E)    \# người dùng, sản phẩm, đơn  
├─ src/shared/                       \# api-client, error-handler (xử lý lỗi \+ form lỗi), validation, utils, slice  
├─ src/components/                   \# Input, Button, Dialog, Loading, Table, Header, Footer...  
├─ src/i18n/languages/{vi,en}.json   \# Lang sinh tự động (npm run gen-lang)  
└─ src/theme/                        \# MUI theme

Quy tắc: lỗi API luôn qua `apiClient` (dialog/redirect chung); lỗi 422 của form luôn qua `handleUnprocessableErrors`; mã thông điệp mới thêm ở cả `frontend/src/i18n/languages/*.json` và `backend/.../Common/Languages/*.json`. Phân quyền thật kiểm ở backend; FE chỉ ẩn/hiện menu và route theo role.

## **4\. Phân công 5 thành viên**

Mỗi người sở hữu 2–3 module backend \+ feature frontend tương ứng, và một mảng KTPM để có thể tự thuyết trình. Thay A–E bằng tên thật.

| Người | Backend (thư mục) | Frontend (thư mục) | Pattern / tài liệu phụ trách |
| :---- | :---- | :---- | :---- |
| A | Common/Events, Common/Persistence, Modules/Identity, tests/Architecture, repo skeleton \+ CI | features/auth, cấu hình Vite/Tailwind | Observer (EventBus), quy tắc phụ thuộc, biểu đồ Development view |
| B | Modules/Catalog, Modules/Inventory | features/catalog, features/seller | Composite (cây danh mục), trừ kho nguyên tử, biểu đồ Class (Logical view) |
| C | Modules/Cart, Modules/Promotion | shared/\*, mocks/ (tùy chọn), features/cart | Decorator \+ Strategy (giá/khuyến mãi), OpenAPI \+ type FE, MSW (tùy chọn) |
| D | Modules/Ordering, Modules/Payment, tests/E2E | features/checkout, features/orders | State, Facade, Template Method, Strategy+Adapter (thanh toán), Sequence checkout/webhook (Process view) |
| E | Modules/Shipping, Modules/Notification, Integration/ | features/notifications, features/admin (khung giao diện Admin; các API và quyền quản trị do A/B/D cung cấp theo module) | Adapter (vận chuyển), Bridge, Abstract Factory (IntegrationKit), Deployment (Physical view), Use case (Scenarios) |

D nặng nhất vì giữ luồng đặt hàng; nếu chậm, E nhận tests/E2E phần hủy đơn. A nặng ở ngày 1 vì dựng khung; xong sớm thì hỗ trợ người khác setup. API cho admin và seller do chủ module cung cấp: A (danh sách người dùng, khóa/mở khóa tài khoản), B (sản phẩm gắn SellerId, admin xem và xóa sản phẩm vi phạm), D (đơn có sản phẩm của seller, danh sách đơn cho admin).

4.1. Ma trận quyền 3 vai trò (RBAC)  
Customer (người mua): xem/tìm kiếm sản phẩm; quản lý giỏ hàng và voucher; đặt hàng COD/Momo; xem và hủy đơn của chính mình khi đơn còn Pending; cập nhật thông tin giao hàng khi checkout. Không được tạo/sửa/xóa sản phẩm hoặc xem đơn của người khác.  
Seller (người bán): xem danh sách sản phẩm; tạo/sửa/xóa sản phẩm thuộc SellerId của mình; xem các đơn có sản phẩm của shop mình và cập nhật trạng thái xử lý theo luồng cho phép. Không được sửa sản phẩm của seller khác, xem thông tin đơn không liên quan hoặc tự cấp quyền Admin.  
Admin: xem/quản lý người dùng, khóa/mở khóa tài khoản; xem tất cả sản phẩm và xóa/ẩn sản phẩm vi phạm; xem tất cả đơn và hỗ trợ cập nhật trạng thái quản trị. Không cần đi qua luồng mua hàng như Customer.  
Quy tắc triển khai: 

* A phụ trách role, JWT claims, \[Authorize\] / policy và API quản lý người dùng;   
* B kiểm tra SellerId ở mọi API sản phẩm và làm API Admin quản lý sản phẩm;   
* D giới hạn API đơn theo CustomerId/SellerId và cung cấp API xem tất cả đơn cho Admin;   
* E làm giao diện Admin tổng hợp và phần Shipping/Notification.

 Phân quyền phải kiểm tra ở Backend; frontend chỉ ẩn/hiện route và menu theo role, không thay thế authorization.

## **5\. Task theo 7 ngày**

Ngày 1–2 dựng khung, hợp đồng và CRUD cơ bản; ngày 3–4 viết nghiệp vụ và màn hình song song; ngày 5 nối FE–BE; ngày 6–7 kiểm thử, hoàn thiện pattern, báo cáo và demo. Backend và database phải chạy được từ ngày 3 để frontend tích hợp song song, không đợi làm xong hết module.

**Ngày 1 (T7 28/11) – Dựng khung**

* ☐ A: tạo solution, Program.cs, AppDbContext, kết nối PostgreSQL, CI build \+ test, push lên repo; cả nhóm pull về sau đó  
* ☐ A: IEventBus, InMemoryEventBus, DomainEventInterceptor; dựng `frontend/` từ base ssr-user (Next.js, trang login/register làm mẫu form lỗi 422)  
* ☐ B, C, D, E: mỗi người viết Contracts/ của module mình (interface, DTO, event) và cả nhóm chốt danh sách API trong OpenAPI  
* ☐ C: frontend: nối `shared/api` với OpenAPI, layout riêng cho Admin (khung chung đã có ở `app/[locale]/(main)`)  
* ☐ E: IIntegrationKit \+ MockIntegrationKit (payment, shipping, notification giả lập)

**Ngày 2 (CN 29/11) – CRUD cơ bản**

* ☐ A: đăng ký, đăng nhập JWT (AuthService) với 3 vai trò Customer, Seller, Admin; features/auth (login, register)  
* ☐ B: CRUD sản phẩm (gắn SellerId, seller chỉ sửa và xóa sản phẩm của mình) và danh mục, tìm kiếm, xem chi tiết  
* ☐ C: Cart/Services: thêm, xóa, sửa số lượng  
* ☐ D: Order model, OrderStatus và bảng chuyển trạng thái hợp lệ (Ordering/States)  
* ☐ E: phí ship cố định (Shipping/Strategies) và MockCarrierProvider

**Ngày 3 (T2 30/11) – Nghiệp vụ**

* ☐ B: Catalog/Composite cho cây danh mục; StockService trừ kho bằng ExecuteUpdateAsync; API admin xem và xóa sản phẩm vi phạm  
* ☐ C: voucher giảm giá đơn giản: Promotion/Decorators (Voucher, FreeShip) \+ Strategies  
* ☐ D: PaymentProviderBase \+ CodProvider \+ MomoProvider (adapter online duy nhất, chạy mock hoặc sandbox), callback thanh toán idempotent; CheckoutFacade tạo đơn COD từ giỏ hàng; hủy đơn khi còn Pending và hoàn kho; API đơn có sản phẩm của seller và danh sách đơn cho admin  
* ☐ E: Notification trong web (kênh InApp) nghe OrderPlaced; Shipping tạo vận đơn giả lập khi nhận OrderConfirmed  
* ☐ A: hỗ trợ người khác setup và merge; viết test boundary bằng NetArchTest; API admin: danh sách người dùng, khóa/mở khóa tài khoản (tài khoản bị khóa không đăng nhập được)

**Ngày 4 (T3 01/12) – Frontend**

* ☐ A: LoginPage, RegisterPage, route bảo vệ theo vai trò (customer, seller, admin)  
* ☐ B: HomePage, SearchPage, ProductDetailPage, seller/ProductManagePage, seller/SellerOrdersPage  
* ☐ C: CartPage, VoucherInput  
* ☐ D: CheckoutPage (nhập địa chỉ, chọn COD hoặc Momo), PaymentResultPage, OrderListPage, OrderDetailPage, CancelDialog  
* ☐ E: admin/UserAdminPage (khóa tài khoản), admin/ProductAdminPage (xóa sản phẩm vi phạm), admin/OrderAdminPage (xem đơn, đổi trạng thái), NotificationBell

**Ngày 5 (T4 02/12) – Nối FE–BE**

* ☐ Cả nhóm: chạy được luồng đăng nhập → xem sản phẩm → giỏ hàng → đặt đơn COD → xem đơn; bỏ MSW nếu có dùng  
* ☐ C: nối FE–BE phần shared/api; cả nhóm sửa lỗi lệch API  
* ☐ D: E2E luồng đặt hàng chính (xUnit \+ WebApplicationFactory)

**Ngày 6 (T5 03/12) – Pattern và kiểm thử**

* ☐ Cả nhóm: hoàn thiện pattern phần mình theo mục 8, bù unit test nghiệp vụ chính của module, sửa lỗi  
* ☐ D: E2E callback thanh toán trùng, hủy đơn và hoàn kho  
* ☐ A: duyệt tests/Architecture xanh, kiểm tra CI trước khi chốt bản demo

**Ngày 7 (T6 04/12) – Báo cáo và demo**

* ☐ Mỗi người: vẽ biểu đồ 4+1 phần mình phụ trách (mục 4), viết mục đối chiếu pattern, làm slide  
* ☐ Cả nhóm: tập demo luồng chính, chuẩn bị dữ liệu mẫu và phương án dự phòng

Thứ tự ưu tiên: (1) backend và database chạy được, (2) luồng đặt hàng COD hoàn chỉnh, (3) frontend đủ để demo, (4) pattern áp dụng rõ ràng, (5) tài liệu, biểu đồ, test. Nếu trễ thì cắt theo thứ tự: NotificationBell, Bridge (gộp vào kênh InApp), ProductAdminPage (xóa sản phẩm vi phạm qua API thay vì giao diện). Giữ bắt buộc: State, Facade, Observer, Strategy \+ Adapter \+ Template (thanh toán), vì đây là luồng chính của demo.

## **6\. Hợp đồng C\# mẫu**

Chỉ là khung interface/lớp trừu tượng để các module nối với nhau; phần thân do người sở hữu module viết. Logic chi tiết xem mục 4 của tài liệu thiết kế (bản Python).

**EventBus (A) – Observer**

public abstract record DomainEvent(Guid Id, DateTime OccurredAt);

public interface IEventHandler\<in TEvent\> where TEvent : DomainEvent  
{  
    Task HandleAsync(TEvent e, CancellationToken ct);  
}

public interface IEventBus  
{  
    Task PublishAsync(DomainEvent e, CancellationToken ct \= default);  
}

// InMemoryEventBus: lấy IEnumerable\<IEventHandler\<T\>\> từ IServiceProvider theo kiểu thực của e rồi gọi tuần tự.  
// DomainEventInterceptor (SaveChangesInterceptor): gom event từ entity, phát SAU khi commit thành công.  
**Payment (D) – Strategy \+ Adapter \+ Template Method (CodProvider \+ MomoProvider)**

public interface IPaymentProvider  
{  
    string Code { get; }  
    Task\<PaymentResult\> CreatePaymentAsync(PaymentRequest r, CancellationToken ct);  
    CallbackResult VerifyCallback(IDictionary\<string, string\> data);  
}

public abstract class PaymentProviderBase : IPaymentProvider  
{  
    public abstract string Code { get; }  
    // Template Method: khung cố định, không cho override  
    public async Task\<PaymentResult\> CreatePaymentAsync(PaymentRequest r, CancellationToken ct)  
    {  
        Validate(r);  
        var raw \= BuildRequest(r);  
        var res \= await SendAsync(raw, ct);  
        return ToResult(res);  
    }  
    protected abstract void Validate(PaymentRequest r);  
    protected abstract object BuildRequest(PaymentRequest r);  
    protected abstract Task\<string\> SendAsync(object raw, CancellationToken ct);  
    protected abstract PaymentResult ToResult(string response);  
    public abstract CallbackResult VerifyCallback(IDictionary\<string, string\> data);  
}

// CodProvider: SendAsync không gọi mạng, trả trạng thái chờ thu tiền khi giao.  
// MomoProvider: Adapter online duy nhất; APP\_MODE=Mock trả phản hồi giả lập, có thể đổi sang sandbox.  
**Shipping (E) – Adapter \+ Strategy (MockCarrierProvider, phí cố định)**

public interface IShippingProvider  
{  
    Task\<ShippingQuote\> QuoteAsync(ShipmentRequest r, CancellationToken ct);  
    Task\<ShipmentInfo\> CreateShipmentAsync(ShipmentRequest r, CancellationToken ct);  
    Task\<TrackingInfo\> TrackAsync(string trackingCode, CancellationToken ct);  
}

public interface IShippingFeeStrategy { decimal Calculate(ShipmentRequest r); }  
**Promotion (C) – Decorator**

public interface IPriceComponent { decimal GetPrice(); }

public abstract class PriceDecorator(IPriceComponent inner) : IPriceComponent  
{  
    protected IPriceComponent Inner \=\> inner;  
    public abstract decimal GetPrice();  
}  
// VoucherDecorator, FreeShipDecorator kế thừa PriceDecorator (FlashSaleDecorator làm thêm nếu kịp)  
**Ordering (D) – State \+ Facade**

public enum OrderStatus { Pending, Paid, Confirmed, Shipping, Delivered, Cancelled }

public abstract class OrderState  
{  
    public virtual OrderState Pay(Order o) \=\> throw new InvalidTransitionException(o.Status, nameof(Pay));  
    public virtual OrderState Confirm(Order o) \=\> throw new InvalidTransitionException(o.Status, nameof(Confirm));  
    public virtual OrderState Ship(Order o) \=\> throw new InvalidTransitionException(o.Status, nameof(Ship));  
    public virtual OrderState Deliver(Order o) \=\> throw new InvalidTransitionException(o.Status, nameof(Deliver));  
    public virtual OrderState Cancel(Order o) \=\> throw new InvalidTransitionException(o.Status, nameof(Cancel));  
}

public sealed class CheckoutFacade(  
    ICartService cart, IShippingService shipping, IPromotionService promo,  
    IInventoryService inventory, IPaymentService payment, AppDbContext db)  
{  
    public Task\<CheckoutResult\> CheckoutAsync(CheckoutCommand cmd, CancellationToken ct) \=\> /\* D viết \*/ throw new NotImplementedException();  
}  
**Integration, Notification, Catalog (E, E, B)**

public interface IIntegrationKit   // Abstract Factory: chỉ làm MockIntegrationKit; Sandbox/Production để mở rộng  
{  
    IEnumerable\<IPaymentProvider\> CreatePaymentProviders();  
    IShippingProvider CreateShippingProvider();  
    INotificationChannel CreateNotificationChannel();  
}

public interface INotificationChannel { Task SendAsync(NotificationMessage m, CancellationToken ct); }  // Bridge: kênh × nội dung  
public abstract class NotificationMessage { public abstract string Render(); }

public interface ICategoryNode   // Composite: Category (composite) và ProductLeaf (leaf)  
{  
    IReadOnlyList\<Guid\> ProductIds { get; }  
    int ProductCount { get; }  
}

## **7\. Quy ước làm việc nhóm**

* Nhánh main được bảo vệ; mỗi người làm trên nhánh feature/\<module\>-\<việc\>, merge bằng PR và cần 1 người khác duyệt.  
* CI chạy build, unit test và tests/Architecture; PR đỏ thì không merge.  
* Sửa Contracts/ của module người khác phải báo chủ module trong PR, vì đó là nơi mọi người phụ thuộc.  
* Mỗi API mới phải có trong OpenAPI trước khi FE dùng; FE chỉ dùng MSW khi API thật chưa xong; backend chạy sớm thì bỏ MSW.  
* Sự kiện chỉ phát sau khi commit; callback thanh toán luôn idempotent; trừ kho chỉ bằng một câu UPDATE có điều kiện.  
* Definition of Done của một task: code \+ test của chính module đó \+ chạy được ở chế độ Mock \+ PR đã duyệt.  
* Họp 15 phút mỗi sáng; ngày 1 chốt Contracts và API, cuối ngày 3 và ngày 5 demo bản chạy được.

## **8\. Pattern nào ở phần nào**

10 pattern, mỗi pattern có một chỗ dùng thật (cột “Dùng ở”) để khi thầy hỏi “dùng để làm gì” thì trả lời được ngay.

| Pattern | Người | File chính | Dùng ở (lý do thật) |
| :---- | :---- | :---- | :---- |
| Observer (EventBus) | A | Common/Events/InMemoryEventBus.cs | OrderConfirmed → Shipping tạo vận đơn giả lập, Notification báo trong web; Ordering không biết hai module này |
| State | D | Ordering/States/\*.cs | Mỗi trạng thái đơn quy định hành động hợp lệ (Pay, Confirm, Cancel), thay chuỗi if status \== |
| Facade | D | Ordering/CheckoutFacade.cs | CheckoutController chỉ gọi 1 hàm, facade điều phối cart, promo, kho, ship, pay |
| Strategy | D, E | Payment/Providers/\*, Shipping/Strategies/\* | Chọn phương thức thanh toán (COD hoặc Momo) và cách tính phí ship lúc chạy theo lựa chọn của khách |
| Adapter | D, E | Payment/Providers/MomoProvider.cs, Shipping/Providers/MockCarrierProvider.cs | Bọc API ngoài (khác định dạng) thành IPaymentProvider / IShippingProvider; bản 1 tuần chỉ làm 1 adapter thanh toán (Momo) và 1 adapter vận chuyển (mock) |
| Template Method | D | Payment/Providers/PaymentProviderBase.cs | Khung Validate → Build → Send → ToResult cố định, mỗi cổng chỉ viết các bước khác nhau |
| Abstract Factory | E | Integration/IIntegrationKit.cs \+ MockIntegrationKit | Một chỗ tạo cả bộ payment \+ shipping \+ notification cùng lúc; hiện chỉ có kit Mock, thêm kit Sandbox sau không phải sửa code gọi |
| Decorator | C | Promotion/Decorators/\*.cs | Xếp chồng giảm giá: voucher, free ship (flash sale nếu kịp) trên cùng một giá gốc |
| Composite | B | Catalog/Composite/\*.cs | Cây danh mục: đếm sản phẩm, lấy sản phẩm của cả nhánh con bằng 1 lời gọi đệ quy |
| Bridge | E | Notification/Channels/\*, Notification/Messages/\* | Kênh (thông báo trong web, log) và loại tin (xác nhận đơn, giao hàng) biến đổi độc lập |

Pattern ngoài danh sách (Singleton, Builder, Proxy, ...) không dùng; lý do ghi ở mục 6 tài liệu thiết kế.

## **9\. Phạm vi cắt giảm cho 1 tuần**

Mục tiêu 1 tuần: website thương mại điện tử chạy được với database thật, demo được luồng đăng nhập → xem sản phẩm → giỏ hàng → đặt đơn (COD hoặc Momo) → xem đơn, đủ 3 vai trò Customer, Seller, Admin, có quản lý trạng thái đơn và các pattern ở mục 8\. Thanh toán online chỉ có 1 adapter (Momo); vận chuyển không tích hợp hãng thật. Bảng dưới liệt kê phần bị cắt hoặc đơn giản hóa.

| Phần | Bản đầy đủ | Bản 1 tuần |
| :---- | :---- | :---- |
| Thanh toán online | Momo, VNPay, webhook, hoàn tiền | COD và 1 adapter online (MomoProvider, chạy mock hoặc sandbox); bỏ VNPay và hoàn tiền, giữ callback idempotent |
| Vận chuyển | GHN, GHTK | Phí ship cố định; MockCarrierProvider |
| Thông báo | Email, SMS | Thông báo trong web (kênh InApp); bỏ nếu thiếu thời gian |
| Seller | Giao diện riêng kèm thống kê doanh thu | Giữ CRUD sản phẩm của mình và xem đơn có sản phẩm của mình; bỏ thống kê |
| Admin | Dashboard | Chỉ bảng người dùng, sản phẩm, đơn hàng; khóa tài khoản, xóa sản phẩm vi phạm; bỏ dashboard |
| Hết hạn đơn | BackgroundService 15 phút | Bỏ; hủy đơn thủ công khi còn Pending |
| IntegrationKit | Mock, Sandbox, Production | Chỉ Mock |
| Tài khoản | Hồ sơ, địa chỉ | Bỏ; nhập địa chỉ ở bước đặt hàng |
| Theo dõi vận đơn | Trang tracking riêng | Hiển thị trạng thái trong chi tiết đơn |
| MSW | Mock API cho mọi feature | Tùy chọn; bỏ nếu backend chạy sớm |
| Kiểm thử E2E | Webhook trùng, hết hạn, hủy | Luồng đặt hàng chính, callback thanh toán trùng và hủy đơn |

Giữ lại (chức năng cốt lõi): đăng ký, đăng nhập; xem danh sách, tìm kiếm, xem chi tiết sản phẩm; giỏ hàng và voucher; đặt hàng COD hoặc thanh toán online (Momo); xem danh sách và chi tiết đơn; hủy đơn khi chưa xử lý; seller CRUD sản phẩm của mình và xem đơn có sản phẩm của mình; admin xem danh sách người dùng, sản phẩm, đơn hàng, khóa tài khoản và xóa sản phẩm vi phạm.
