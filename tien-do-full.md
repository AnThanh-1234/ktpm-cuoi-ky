# Tiến độ đầy đủ so với kế hoạch 7 ngày (cập nhật chiều T2 30/11 — ngày 3)

**Nguồn:** `origin/main` tại `cc44df7` (đã gồm PR #3, #4, #5) và nhánh `feature/catalog-inventory` (backend + FE Catalog của B, chưa mở/merge PR).
**Ký hiệu:** ✅ đã merge vào `main` · 🟡 có trên nhánh/PR chưa merge · ⬜ chưa làm.
**Test:** `main` 112/112 đạt; nhánh `feature/catalog-inventory` 136/136 đạt. E2E trình duyệt: `auth`, `admin-users`, `catalog` (34/34 trên nhánh Catalog).

## 1. Tổng quan

| Hạng mục | Tiến độ ước tính | Thay đổi so với báo cáo trước | Ghi chú |
| :-- | :-- | :-- | :-- |
| Hạ tầng + Identity (A) | ~100% | — | Xong và merge |
| Ordering + Payment (D) | ~90% ✅ | từ ~70%: PR #5 đã sửa 2 lỗi nghiêm trọng và merge | Còn kiểm tra FE (PaymentResult, CancelDialog, seller xem đơn) |
| Catalog + Inventory (B) | ~85% 🟡 | từ ~5%: backend + FE xong trên nhánh | Còn `seller/SellerOrdersPage`; chờ mở PR và merge |
| Shipping + Notification + Integration (E) | ~40% | — | Mock + DI xong; thiếu service, handler, FE |
| Cart + Promotion (C) | 🟡 Đã triển khai Cart, Promotion và kho voucher | Cart theo SKU, chọn dòng, kiểm tra giỏ mới nhất, preview, Admin CRUD và Customer claim/lưu voucher | Cần phối hợp D để kiểm tra quyền sử dụng, ghi tiêu thụ voucher và ràng buộc phiên bản giỏ với Checkout. Xem `docs/cart-promotion-progress.md`. |
| Frontend | ~50% | từ ~15% | Auth, Admin users, Checkout/Orders (D, đã merge), Catalog + Seller (nhánh) |
| **Cả dự án (luồng demo)** | **~55%** | từ ~35% | Luồng mua hàng chưa chạy được do thiếu Cart/Shipping/Promotion |

**Điều kiện chạy luồng demo** (đăng nhập → xem sản phẩm → giỏ → đặt đơn COD → xem đơn): đã có đăng nhập, xem sản phẩm (nhánh Catalog), và đặt đơn/xem đơn (D). Còn thiếu: `ICartService` (C), `IShippingService` (E), `IPromotionService` (C). Đến khi đó `POST /orders/checkout` vẫn trả 500.

## 2. Theo từng ngày của kế hoạch

### Ngày 1 — Dựng khung

| Việc | Trạng thái |
| :-- | :-- |
| A: solution, `Program.cs`, `AppDbContext`, PostgreSQL, CI build + test | ✅ |
| A: `IEventBus`, `InMemoryEventBus`, `DomainEventInterceptor`; dựng `frontend/` từ base ssr-user | ✅ |
| B, C, D, E: Contracts của module | ✅ |
| C: nối OpenAPI với FE (`gen-api`), layout Admin | 🟡 `gen-api` đã sinh từ backend Development (file sinh ra bị `.gitignore`); giao diện Admin voucher chưa triển khai |
| E: `IIntegrationKit` + `MockIntegrationKit` | ✅ (đã nối DI theo `AppMode`, có test) |

### Ngày 2 — CRUD cơ bản

| Việc | Trạng thái |
| :-- | :-- |
| A: đăng ký, đăng nhập JWT, 3 vai trò; FE login/register | ✅ |
| B: CRUD sản phẩm + danh mục + tìm kiếm + chi tiết | 🟡 nhánh `feature/catalog-inventory` |
| C: `CartService` thêm/xóa/sửa | ✅ |
| D: Order model, `OrderStatus`, bảng chuyển trạng thái | ✅ |
| E: phí ship cố định + `MockCarrierProvider` | ✅ |

### Ngày 3 — Nghiệp vụ

| Việc | Trạng thái |
| :-- | :-- |
| A: test ranh giới NetArchTest; API admin users (danh sách, khóa/mở khóa) | ✅ |
| B: `Composite` danh mục; `StockService` trừ kho nguyên tử; API admin sản phẩm | 🟡 nhánh `feature/catalog-inventory` (trừ kho test 30 người mua song song không âm; Composite có test) |
| C: voucher, `PriceDecorator` (Voucher, FreeShip), Strategy | ✅ Đã có Decorator và Strategy, CRUD Admin, seed Development và test Promotion |
| D: `PaymentProviderBase`, COD, Momo, callback idempotent, `CheckoutFacade`, hủy đơn, API đơn seller/admin | ✅ (đã sửa lỗi review: callback chỉ bật ở Development + Mock, đơn Momo chưa trả tiền không xác nhận được) |
| E: Notification InApp nghe `OrderPlaced`; Shipping tạo vận đơn khi `OrderConfirmed` | ⬜ (mới có kênh mock, chưa có handler) |

### Ngày 4 — Frontend

| Việc | Trạng thái |
| :-- | :-- |
| A: Login, Register, route bảo vệ theo vai trò | ✅ |
| B: HomePage (tìm kiếm + lọc danh mục), ProductDetail, seller/ProductManage | 🟡 nhánh `feature/catalog-inventory` (E2E 34/34) |
| B: SearchPage riêng | ➖ gộp vào trang chủ |
| B: seller/SellerOrdersPage | ⬜ (API `/seller/orders` đã có từ D) |
| C: CartPage, VoucherInput | 🟡 Cart theo SKU, chọn dòng, preview toàn bộ giỏ và Customer Wallet đã triển khai trên nhánh C |
| D: Checkout, OrderList, OrderDetail | ✅ |
| D: PaymentResult, CancelDialog | ❓ chưa kiểm tra |
| E: admin/UserAdmin | ✅ (A làm thay, có bảng + lưới + phân trang) |
| E: admin/ProductAdmin, admin/OrderAdmin, NotificationBell | ⬜ (API admin sản phẩm đã có ở nhánh Catalog) |

### Ngày 5 — Nối FE–BE

| Việc | Trạng thái |
| :-- | :-- |
| Cả nhóm: chạy luồng đăng nhập → sản phẩm → giỏ → đặt COD → xem đơn | ⬜ (thiếu Cart, Shipping, Promotion) |
| C: nối Cart/Promotion qua shared API | 🟡 Cart, preview và kho voucher gọi API thật. Chờ D nối vòng đời voucher đã nhận vào Checkout. |
| D: E2E luồng đặt hàng chính (xUnit + WebApplicationFactory) | ✅ `OrderingE2ETests` (dùng bản giả cho C/E; Catalog/Inventory thật chưa nối) |

### Ngày 6–7 — Pattern, kiểm thử, báo cáo

| Việc | Trạng thái |
| :-- | :-- |
| Hoàn thiện pattern + unit test mỗi module | Xem mục 3 |
| C: kiểm thử và tài liệu Cart/Promotion | 🟡 Có test API, test Playwright, kiểm tra nâng cấp PostgreSQL và tài liệu 4+1 trên nhánh C. |
| A: duyệt `tests/Architecture` xanh, kiểm tra CI | ✅ hiện xanh |
| Biểu đồ 4+1, mục đối chiếu pattern, slide (mỗi người) | ⬜ (D có `part-d-viva-guide.md`) |
| Dữ liệu mẫu demo + phương án dự phòng | 🟡 có dữ liệu mẫu sản phẩm/danh mục/người bán (Development) trên nhánh Catalog; chưa có voucher |

## 3. Pattern (mục 8 của kế hoạch)

| Pattern | Người | Trạng thái |
| :-- | :-- | :-- |
| Observer (EventBus) | A | ✅ code + test; handler thật đầu tiên: Inventory nghe `ProductCreated`/`ProductDeleted` (nhánh Catalog) |
| State | D | ✅ |
| Facade | D | ✅ (`CheckoutFacade`) |
| Strategy | D, E | ✅ phí ship cố định và chọn COD/Momo |
| Adapter | D, E | ✅ `MockCarrierProvider`, `MomoProvider` |
| Template Method | D | ✅ (`PaymentProviderBase`) |
| Abstract Factory | E | ✅ `IIntegrationKit` + `MockIntegrationKit` |
| Composite | B | 🟡 `CategoryNode`/`ProductLeaf` + test (nhánh Catalog) |
| Decorator | C | ✅ Có `VoucherDecorator` và `FreeShipDecorator` xếp chuỗi, có test |
| Bridge | E | ⬜ mới có `NotificationMessage` + `INotificationChannel` |

## 4. Rủi ro và việc cần làm ngay

1. **Mở và merge PR `feature/catalog-inventory`** để B, D, C, E dùng được Catalog/Inventory. Sau đó mọi người `git pull`; migration `AddCatalogInventory` đụng `AppDbContextModelSnapshot.cs`, nên ai merge sau tạo lại migration của mình, không sửa tay snapshot.
2. **C:** Cart, Promotion và kho voucher đã có trên nhánh. Cần thống nhất với D cơ chế kiểm tra voucher đã nhận và ghi tiêu thụ trong xác nhận đơn.
3. **E:** thiếu `ShippingService` (`IShippingService`, báo phí) và handler `OrderConfirmed`/`OrderPlaced`. Cần chốt với D chữ ký `QuoteAsync` (đang yêu cầu `OrderId` nhưng lúc báo phí chưa có đơn).
4. **Checkout trả 500** cho đến khi có `ICartService`, `IShippingService`, `IPromotionService`.
5. **D:** kiểm tra FE (PaymentResult, CancelDialog, seller xem đơn); nối checkout với Catalog/Inventory thật sau khi PR Catalog merge.
6. **Voucher (C):** cấu hình Development hỗ trợ seed `DEMO10` và `DEMOSHIP`.
7. **Chưa ai làm tài liệu/biểu đồ 4+1/slide**; nên bắt đầu từ ngày 5 theo kế hoạch.
8. **Chỉnh lại Header cho Customer (A, C):** Hiện Header đang để rời nút `Đơn hàng`, `Đặt hàng`, tên user và `Đăng xuất`. Cần sửa lại thành **Giỏ hàng** (C gắn khi xong `CartPage`, bỏ nút `Đặt hàng` rời) + **Avatar dropdown** (A gom `Lịch sử đơn hàng`, `Profile` nếu bổ sung, và `Đăng xuất` vào menu Avatar). Chi tiết xem `docs/ui-header-request.md`.

## 5. Đã có sẵn cho cả nhóm (A bàn giao)

- Hợp đồng lỗi/422 thống nhất BE–FE; phân trang dùng chung (`PageOptions`, `ToPageAsync`, `usePaginatedList`, `DataTable`, `GridView`).
- Tên bảng/cột `snake_case` tự động, có test bắt vi phạm.
- JWT trong cookie httpOnly, refresh token xoay vòng, khóa tài khoản có hiệu lực ngay.
- `ICurrentUser` để lọc theo `CustomerId`/`SellerId`.
- Bộ E2E trình duyệt `frontend/e2e` (`npm run e2e`: auth, admin-users, catalog).
- Test ranh giới module (NetArchTest) chạy trong CI.
