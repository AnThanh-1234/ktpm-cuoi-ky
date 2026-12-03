# Part E — Shipping, Notification và Integration

Tài liệu này mô tả phần E trong modular monolith hiện tại: kênh thông báo InApp, tạo vận đơn mô phỏng,
IntegrationKit ở `AppMode=Mock`, cùng các pattern Bridge, Abstract Factory, Adapter và Strategy.

## 1. Phạm vi và use cases

- **Customer** xem thông báo của chính mình, đánh dấu thông báo đã đọc, đặt đơn và nhận thông báo khi đơn
  được tạo hoặc xác nhận.
- **Admin** dùng các trang quản trị để xem người dùng, sản phẩm và đơn hàng. API quản trị thuộc Identity,
  Catalog và Ordering; phần E tích hợp giao diện với các API đó.
- Khi `OrderPlacedEvent` được phát sau khi lưu đơn, handler tạo thông báo InApp.
- Khi `OrderConfirmedEvent` được phát sau khi đơn chuyển trạng thái thành công, Notification tạo thông báo
  xác nhận; Shipping tạo vận đơn Mock và lưu tracking qua `IOrderService`.
- Không có kết nối hãng vận chuyển hoặc cổng thanh toán thật. Chế độ duy nhất được hỗ trợ là `Mock`.

```mermaid
flowchart LR
    Customer[Customer]
    Admin[Admin]
    subgraph Web[Next.js frontend]
        Bell[NotificationBell]
        AdminUI[Admin Users / Products / Orders]
    end
    subgraph Api[ASP.NET Core API]
        NotificationAPI[NotificationsController]
        AdminAPIs[Identity / Catalog / Ordering APIs]
        Events[Domain Events]
        InApp[InAppNotificationChannel]
        Shipping[MockCarrierProvider]
    end
    DB[(PostgreSQL)]

    Customer --> Bell
    Admin --> AdminUI
    Bell --> NotificationAPI
    AdminUI --> AdminAPIs
    NotificationAPI --> DB
    Events --> InApp
    Events --> Shipping
    InApp --> DB
    Shipping --> AdminAPIs
```

## 2. Deployment view (Physical view)

```mermaid
flowchart LR
    Browser[Customer / Seller / Admin browser]
    Next[Next.js 16 frontend]
    Api[ASP.NET Core .NET 10 API]
    subgraph ApiProcess[Trong tiến trình API]
        Modules[Identity, Catalog, Cart, Ordering, Payment]
        EModules[Shipping, Notification]
        EventBus[InMemoryEventBus]
        Kit[MockIntegrationKit]
        Carrier[MockCarrierProvider]
        Channels[InApp / Mock notification channels]
    end
    DB[(PostgreSQL)]

    Browser <-->|HTTP + HttpOnly cookie| Next
    Next -->|API + cookie credentials| Api
    Api --- Modules
    Api --- EModules
    Api --- EventBus
    Api --- Kit
    Kit --> Carrier
    Kit --> Channels
    Api -->|EF Core / Npgsql| DB
```

Frontend, API và PostgreSQL là các tiến trình/nút triển khai riêng. Các module backend và EventBus nằm trong
cùng ASP.NET Core process; đây là **modular monolith**, không phải các microservice. `MockIntegrationKit`
không mở kết nối ra hãng vận chuyển hoặc cổng thanh toán bên ngoài.

## 3. Luồng sự kiện và tracking

```mermaid
sequenceDiagram
    actor Customer
    participant Ordering
    participant DB as PostgreSQL
    participant Bus as InMemoryEventBus
    participant Notify as OrderConfirmedNotificationHandler
    participant Channel as InAppNotificationChannel
    participant Ship as OrderConfirmedShipmentHandler
    participant Carrier as MockCarrierProvider

    Ordering->>DB: Commit trạng thái OrderConfirmed
    DB->>Bus: Publish OrderConfirmedEvent sau commit
    Bus->>Notify: HandleAsync(event)
    Notify->>Channel: SendAsync(customerId, OrderConfirmedMessage)
    Channel->>DB: Lưu notification type + payload
    Bus->>Ship: HandleAsync(event)
    Ship->>Ordering: IOrderService.GetByIdAsync
    Ship->>Carrier: CreateShipmentAsync
    Carrier-->>Ship: MOCK-{OrderId}
    Ship->>Ordering: IOrderService.SetTrackingIdAsync
    Ordering->>DB: Lưu tracking ID
```

Các handler mở scope riêng khi gọi service/kênh cần `AppDbContext`, tránh dùng chung tracker với thao tác
đang lưu event. EventBus chạy sau commit và xử lý lỗi handler theo cơ chế log hiện tại; hệ thống chưa có
transactional outbox hay cơ chế retry bền vững.

## 4. Bridge — thông điệp × kênh

```mermaid
classDiagram
    class NotificationMessage {
        <<abstract>>
        +Type string
        +SerializePayload() string
        +Render() string
    }
    class OrderPlacedNotificationMessage
    class OrderConfirmedNotificationMessage
    class INotificationChannel {
        <<interface>>
        +SendAsync(userId, message, ct)
    }
    class InAppNotificationChannel
    class MockNotificationChannel
    class OrderPlacedNotificationHandler
    class OrderConfirmedNotificationHandler

    NotificationMessage <|-- OrderPlacedNotificationMessage
    NotificationMessage <|-- OrderConfirmedNotificationMessage
    INotificationChannel <|.. InAppNotificationChannel
    INotificationChannel <|.. MockNotificationChannel
    OrderPlacedNotificationHandler --> INotificationChannel
    OrderConfirmedNotificationHandler --> INotificationChannel
```

Abstraction là `NotificationMessage`, implementor là `INotificationChannel`. Có thể thêm loại thông báo
mới mà không tạo một channel riêng cho loại đó, hoặc thêm channel mới mà không thay đổi từng message.
`InAppNotificationChannel` lưu type và payload; frontend quyết định cách hiển thị theo locale. Hai message
hiện có là `order_placed` và `order_confirmed`.

## 5. Abstract Factory và Adapter

```mermaid
classDiagram
    class IIntegrationKit {
        <<interface>>
        +CreatePaymentProviders()
        +CreateShippingProvider()
        +CreateNotificationChannel()
    }
    class MockIntegrationKit
    class IPaymentProvider {
        <<interface>>
    }
    class IShippingProvider {
        <<interface>>
    }
    class INotificationChannel {
        <<interface>>
    }
    class MockCarrierProvider
    class InAppNotificationChannel
    class IShippingFeeStrategy {
        <<interface>>
        +Calculate(request) decimal
    }

    IIntegrationKit <|.. MockIntegrationKit
    MockIntegrationKit ..> IPaymentProvider : creates Mock provider
    MockIntegrationKit ..> IShippingProvider : creates
    MockIntegrationKit ..> INotificationChannel : creates
    IShippingProvider <|.. MockCarrierProvider
    MockCarrierProvider --> IShippingFeeStrategy
    IShippingFeeStrategy <|.. FixedFeeShippingStrategy
    IShippingFeeStrategy <|.. ExpressShippingFeeStrategy
    INotificationChannel <|.. InAppNotificationChannel
```

- **Abstract Factory:** `IIntegrationKit` mô tả nhóm provider/channel; hiện chỉ có `MockIntegrationKit`.
  `IntegrationModule` đăng ký shipping provider và notification channel từ kit. Payment module hiện đăng ký
  `CodProvider` và `MomoProvider` trực tiếp; `CreatePaymentProviders()` vẫn là factory method của hợp đồng
  nhưng chưa được dùng để đăng ký DI.
- **Adapter:** `MockCarrierProvider` hiện thực `IShippingProvider` và cung cấp quote, tạo shipment, tracking
  theo contract nội bộ. Đây là adapter mô phỏng; chưa bọc API hãng vận chuyển thật.
- **Strategy:** `MockIntegrationKit` chọn `Fixed` hoặc `Express` theo cấu hình toàn hệ thống
  `Shipping:FeeStrategy` khi ứng dụng khởi động; lựa chọn này áp dụng cho mọi khách hàng và khách hàng
  không tự chọn strategy trong request. Có thể đổi strategy bằng cấu hình lúc triển khai/chạy ứng dụng,
  nhưng hiện chưa hỗ trợ chọn riêng theo từng đơn/khách như kế hoạch nêu. Giá trị không hỗ trợ bị từ chối
  ngay khi đăng ký dịch vụ lúc khởi động. `Express` tính
  `ExpressBaseFee + Weight × ExpressFeePerWeightUnit`; weight hiện được gửi từ số lượng dòng hàng, không
  phải số kg đo thực tế.

## 6. So sánh các pattern phần E

| Pattern | Thay đổi được tách riêng | Vai trò trong hệ thống | Giới hạn hiện tại |
| --- | --- | --- | --- |
| Bridge | Nội dung thông báo và kênh gửi | Message type độc lập với InApp/Mock channel | Mới có hai message type |
| Abstract Factory | Bộ provider/channel theo môi trường | Tạo các tích hợp Mock tại composition root | Chưa có Sandbox/Production; payment DI vẫn do Payment module đăng ký |
| Adapter | Contract nội bộ và provider vận chuyển | `MockCarrierProvider` tuân theo `IShippingProvider` | Chưa gọi nhà vận chuyển bên ngoài |
| Strategy | Thuật toán tính phí vận chuyển | Chọn `Fixed` hoặc `Express` bằng cấu hình | Cân nặng hiện là số lượng item ước tính |
| Observer | Ordering và các phản ứng sau commit | EventBus thông báo Notification/Shipping mà Ordering không phụ thuộc trực tiếp | Handler lỗi được log; chưa có outbox/retry bền vững |

## 7. Nội dung gợi ý cho slide

1. **Phạm vi E:** Shipping, Notification, Integration trong modular monolith; chỉ chạy Mock.
2. **Luồng nghiệp vụ:** `OrderPlaced` tạo notification; `OrderConfirmed` vừa gửi notification vừa tạo tracking.
3. **Bridge:** thêm message type hoặc channel độc lập; minh họa `order_placed` / `order_confirmed`.
4. **Tích hợp vận chuyển:** `IIntegrationKit` tạo `MockCarrierProvider`; Adapter chuẩn hóa API và Strategy chọn Fixed/Express.
5. **Deployment và giới hạn:** Browser → Next.js → API → PostgreSQL; không có carrier/payment thật, EventBus chưa dùng outbox.

## 8. Mã nguồn tham chiếu

- [IIntegrationKit](../backend/src/Ecommerce.Api/Integration/IIntegrationKit.cs)
- [MockIntegrationKit](../backend/src/Ecommerce.Api/Integration/MockIntegrationKit.cs)
- [Shipping contracts](../backend/src/Ecommerce.Api/Modules/Shipping/Contracts/ShippingContracts.cs)
- [MockCarrierProvider](../backend/src/Ecommerce.Api/Modules/Shipping/Providers/MockCarrierProvider.cs)
- [Notification contracts](../backend/src/Ecommerce.Api/Modules/Notification/Contracts/NotificationContracts.cs)
- [OrderPlaced handler](../backend/src/Ecommerce.Api/Modules/Notification/Handlers/OrderPlacedNotificationHandler.cs)
- [OrderConfirmed notification handler](../backend/src/Ecommerce.Api/Modules/Notification/Handlers/OrderConfirmedNotificationHandler.cs)
- [OrderConfirmed shipment handler](../backend/src/Ecommerce.Api/Modules/Shipping/Handlers/OrderConfirmedShipmentHandler.cs)
