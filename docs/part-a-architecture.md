# Phần A — Hạ tầng, Identity, Observer và Development view

Phạm vi của A: khung solution và CI, `Common/Events` (Observer), `Common/Persistence`, module `Identity`, test ranh giới `tests/Architecture`, FE xác thực và quản trị người dùng.

## 1. Development view (cấu trúc mã và quy tắc phụ thuộc)

Một solution, một project API (modular monolith). Mỗi module là một thư mục trong `Modules/`, gồm `Contracts/` (phần công khai) và phần nội bộ (Entities, Services, Controllers, Persistence, Handlers).

```mermaid
flowchart TB
    subgraph Common[Common — dùng chung, KHÔNG biết module nào]
        Events[Events: DomainEvent, IEventBus, InMemoryEventBus]
        Persist[Persistence: AppDbContext, DomainEventInterceptor]
        Errors[Errors: ApiException, ValidationFilter]
        Paging[Paging: PageOptions, ToPageAsync]
    end
    subgraph Modules
        Identity
        Catalog
        Inventory
        Cart
        Promotion
        Ordering
        Payment
        Shipping
        Notification
    end
    Integration[Integration: IIntegrationKit, MockIntegrationKit, DevDataSeeder]
    Modules --> Common
    Integration --> Modules
    Cart -. Contracts .-> Catalog
    Cart -. Contracts .-> Identity
    Cart -. Contracts .-> Inventory
    Catalog -. Contracts .-> Identity
    Catalog -. Contracts .-> Inventory
    Inventory -. Contracts .-> Catalog
    Inventory -. Contracts .-> Identity
    Notification -. Contracts .-> Identity
    Notification -. Contracts .-> Ordering
    Ordering -. Contracts .-> Cart
    Ordering -. Contracts .-> Catalog
    Ordering -. Contracts .-> Identity
    Ordering -. Contracts .-> Inventory
    Ordering -. Contracts .-> Payment
    Ordering -. Contracts .-> Promotion
    Ordering -. Contracts .-> Shipping
    Payment -. Contracts .-> Ordering
    Promotion -. Contracts .-> Cart
    Promotion -. Contracts .-> Identity
    Promotion -. Contracts .-> Shipping
    Shipping -. Contracts .-> Ordering
```

Nét đứt là phụ thuộc **chỉ qua `Contracts`** (quét từ các câu `using` thật của mã nguồn) (interface, DTO, event). Quy tắc được ép bằng test, không dựa vào thỏa thuận miệng:

| Test (NetArchTest) | Ý nghĩa |
| :-- | :-- |
| `Module_only_depends_on_Contracts_of_other_modules` (9 module) | Một module không được tham chiếu kiểu nội bộ (Entities, Services, Controllers...) của module khác |
| `Common_does_not_depend_on_Modules` | `Common` không phụ thuộc bất kỳ module nào, nên dùng lại được và không vòng |
| `DatabaseNamingTests` | Tên bảng/cột `snake_case`, bắt vi phạm ngay khi build |

Lợi ích khi bảo vệ: có thể tách một module thành service riêng sau này vì mọi tương tác đã đi qua hợp đồng; vi phạm bị CI chặn (test chạy trong pipeline build + test).

Lưu ý có chủ ý: `Integration/` là composition root, được phép dùng nhiều module (ví dụ `DevDataSeeder` tạo người bán, danh mục, sản phẩm).

## 2. Observer (Event Bus)

**Vấn đề:** khi đơn được xác nhận, hệ thống phải tạo vận đơn và báo cho khách, nhưng `Ordering` không được biết `Shipping` hay `Notification`.

**Giải pháp:** `Ordering` chỉ phát `OrderConfirmedEvent`. Bất kỳ module nào cũng có thể đăng ký handler.

| Thành phần | File | Vai trò |
| :-- | :-- | :-- |
| `DomainEvent` | `Common/Events/DomainEvent.cs` | Lớp cơ sở (record): `Id`, `OccurredAt` |
| `AggregateRoot` | cùng file | Entity phát sự kiện bằng `Raise(...)`, sự kiện được gom trong danh sách |
| `IEventHandler<T>` | cùng file | Observer: mỗi handler xử lý một loại sự kiện |
| `InMemoryEventBus` | `Common/Events/InMemoryEventBus.cs` | Subject: lấy mọi `IEventHandler<T>` theo kiểu thực của sự kiện từ DI, gọi tuần tự; handler lỗi chỉ ghi log |
| `DomainEventInterceptor` | `Common/Persistence/DomainEventInterceptor.cs` | Gom sự kiện từ `AggregateRoot` lúc `SavingChanges`, chỉ phát **sau khi commit** (`SavedChanges`); lưu thất bại thì bỏ |
| `AddEventHandlersFromAssembly` | `InMemoryEventBus.cs` | Tự đăng ký mọi handler trong assembly |

```mermaid
sequenceDiagram
    participant O as OrderService (Ordering)
    participant DB as AppDbContext + Interceptor
    participant Bus as InMemoryEventBus
    participant S as OrderConfirmedShipmentHandler (Shipping)
    participant N as OrderConfirmedNotificationHandler (Notification)
    O->>DB: order.Confirm() → Raise(OrderConfirmedEvent); SaveChangesAsync
    DB->>DB: commit thành công
    DB->>Bus: PublishAsync(OrderConfirmedEvent)
    Bus->>S: HandleAsync → tạo vận đơn MOCK-…, lưu tracking_id
    Bus->>N: HandleAsync → tạo thông báo order_confirmed
```

Các sự kiện hiện có:

| Sự kiện | Phát bởi | Handler |
| :-- | :-- | :-- |
| `OrderPlacedEvent` | Ordering (sau thanh toán) | `OrderPlacedNotificationHandler` |
| `OrderConfirmedEvent` | Ordering | `OrderConfirmedShipmentHandler`, `OrderConfirmedNotificationHandler` |
| `OrderCancelledEvent`, `PaymentSucceededEvent` | Ordering, Payment | (khai báo trong Contracts) |
| `ProductCreatedEvent`, `ProductVariantsSyncedEvent`, `ProductDeletedEvent` | Catalog | `CreateStockOnProductCreated`, `SyncStockOnProductVariantsSynced`, `RemoveStockOnProductDeleted` (Inventory) |
| `UserRegisteredEvent` | Identity | (dành cho mở rộng) |

**Quy tắc khi viết handler:** dùng `IServiceScopeFactory` tạo scope và `AppDbContext` riêng (không `SaveChanges` lồng trong lúc đang lưu); handler lỗi không làm hỏng request vì dữ liệu đã commit.

**Giới hạn đã biết:** bus chạy trong tiến trình, tuần tự và không có hàng đợi bền. Nếu tiến trình dừng giữa lúc commit và phát sự kiện thì sự kiện mất (chấp nhận cho bản 1 tuần; hướng nâng cấp là outbox).

## 3. Identity và bảo mật

| Chủ đề | Cách làm |
| :-- | :-- |
| Đăng nhập | JWT (access) + refresh token xoay vòng; mật khẩu băm BCrypt, work factor cấu hình `Auth:BcryptWorkFactor` (11 mặc định, 10 ở Development) |
| Lưu token | Cookie httpOnly; `Authorization: Bearer` vẫn dùng được cho Postman |
| Phân quyền | 3 vai trò `Customer`, `Seller`, `Admin`; `[Authorize(Roles=…)]`; `ICurrentUser` để lọc theo `CustomerId`/`SellerId` |
| Khóa tài khoản | `OnTokenValidated` kiểm tra khóa mỗi request, cache 30 giây và xóa ngay khi `SetLockedAsync` |
| Refresh | Token cũ dùng lại bị từ chối; token hết hạn trả `MSE00037` để FE tự refresh |
| Hợp đồng lỗi | `{statusCode, message, data}`; 422 theo trường; mã `MSExxxxx` dùng chung hai phía |
| CORS | Origin cấu hình, có credentials, preflight cache 10 phút |

## 4. Đối chiếu pattern (phần A)

| Pattern | Chỗ dùng | Lý do chọn |
| :-- | :-- | :-- |
| Observer | `IEventBus` + `IEventHandler<T>` | Tách Ordering khỏi Shipping/Notification/Inventory; thêm người nghe không sửa người phát |
| Template/Interceptor (EF) | `DomainEventInterceptor` | Phát sự kiện đúng thời điểm (sau commit) mà module không phải nhớ |

## 5. Kiểm chứng

- `dotnet test`: kiểm tra ranh giới module, quy ước tên bảng, EventBus, Identity (đăng ký, đăng nhập, khóa, refresh), hợp đồng lỗi và phân trang.
- E2E trình duyệt (`frontend/e2e`): `auth` (25), `admin-users` (38), `token-refresh`.
