# Tiến độ đầy đủ so với kế hoạch 7 ngày (cập nhật 01/12 — ngày 4)

**Nguồn:** `origin/main` tại `7705bd5` (đã gồm PR #3–#13).
**Ký hiệu:** ✅ đã merge vào `main` · 🟡 làm một phần · ⬜ chưa làm.
**Test:** `main` 181/181 đạt (xUnit, gồm NetArchTest, E2E Ordering qua WebApplicationFactory). E2E trình duyệt trong repo: `auth`, `admin-users`, `catalog`, `token-refresh`.
**Đã chạy thật trên PostgreSQL (lúc review PR #11 và #13):** luồng đăng nhập → sản phẩm có biến thể → giỏ → voucher → checkout COD → trừ kho → idempotency → thông báo → vận đơn → hủy đơn hoàn kho (39/39 bước API), giỏ/checkout trên giao diện (12/12), admin (sản phẩm, đơn, chuông).

## 1. Tổng quan

| Hạng mục | Tiến độ | Ghi chú |
| :-- | :-- | :-- |
| Hạ tầng + Identity (A) | ✅ ~100% | Thêm tối ưu đăng nhập/đăng xuất (mục 4) |
| Catalog + Inventory (B) | ✅ ~95% | Biến thể SKU nối đến giỏ, đơn, kho; upload ảnh; trang seller và đơn của seller; giao diện cửa hàng mới (PR #13) |
| Cart + Promotion (C) | ✅ ~95% | Giỏ theo biến thể, voucher lưu DB, admin CRUD `/admin/vouchers`, xem trước `/promotions/apply`, Customer Wallet và vòng đời giữ/consume/release voucher trong Order. Thiếu UI quản trị voucher. |
| Ordering + Payment (D) | ✅ ~98% | Idempotency-Key, giữ voucher khi tạo đơn, consume tại `Confirmed`, release khi hủy trước consume/khởi tạo payment lỗi, callback idempotent, `OrderPlaced`, `tracking_id`, trang kết quả thanh toán |
| Shipping + Notification + Integration (E) | ✅ ~85% | Thông báo InApp + chuông, vận đơn mock khi xác nhận đơn, admin FE. Còn mỏng: Bridge (1 loại tin), Shipping Strategy (1 loại phí) |
| Frontend | ✅ ~90% | Auth, catalog, seller, giỏ, checkout, đơn, admin (người dùng, sản phẩm, đơn), hồ sơ, avatar menu |
| **Cả dự án (luồng demo)** | **~90%** | Luồng mua hàng chạy đến cuối; phần còn lại chủ yếu là tài liệu và báo cáo |

## 2. Theo từng ngày của kế hoạch

| Ngày | Việc | Trạng thái |
| :-- | :-- | :-- |
| 1 | Skeleton, EventBus, `frontend/` từ base, Contracts, `IIntegrationKit` + Mock | ✅ |
| 1 | C: layout Admin riêng | 🟡 dùng chung layout `(main)`, trang admin nằm dưới `/admin/*` |
| 2 | A: đăng ký/đăng nhập JWT, 3 vai trò, FE login/register | ✅ |
| 2 | B: CRUD sản phẩm, danh mục, tìm kiếm, chi tiết | ✅ |
| 2 | C: Cart thêm/xóa/sửa | ✅ (theo `(productId, variantId)`) |
| 2 | D: Order, `OrderStatus`, State | ✅ |
| 2 | E: phí ship cố định + `MockCarrierProvider` | ✅ |
| 3 | A: NetArchTest, admin users (danh sách, khóa/mở khóa) | ✅ |
| 3 | B: Composite danh mục, trừ kho nguyên tử, API admin sản phẩm | ✅ |
| 3 | C: Decorator (Voucher, FreeShip) + Strategy | ✅ |
| 3 | D: Payment (COD, Momo mock), callback idempotent, CheckoutFacade, hủy đơn, API đơn seller/admin | ✅ |
| 3 | E: Notification InApp nghe `OrderPlaced`; Shipping tạo vận đơn khi `OrderConfirmed` | ✅ |
| 4 | A: Login, Register, route theo vai trò | ✅ |
| 4 | B: HomePage (tìm kiếm + lọc), ProductDetail, seller/ProductManage, seller/SellerOrders | ✅ (SearchPage gộp vào trang chủ) |
| 4 | C: CartPage, VoucherInput (ở checkout) | ✅ |
| 4 | D: Checkout, PaymentResult, OrderList, OrderDetail, hủy đơn | ✅ |
| 4 | E: admin Users, Products, Orders, NotificationBell | ✅ |
| 5 | Cả nhóm: luồng đăng nhập → sản phẩm → giỏ → COD → xem đơn | ✅ chạy thật trên PostgreSQL |
| 5 | D: E2E luồng đặt hàng chính | ✅ `OrderingE2ETests` |
| 6 | Pattern + unit test mỗi module | 🟡 xem mục 3 |
| 6 | D: E2E callback thanh toán trùng, hủy đơn hoàn kho | 🟡 cần rà lại `OrderingE2ETests` |
| 6 | A: duyệt tests/Architecture xanh, kiểm tra CI | ✅ hiện xanh |
| 7 | Biểu đồ 4+1, mục đối chiếu pattern, slide | 🟡 xem mục 4 |
| 7 | Dữ liệu mẫu demo + phương án dự phòng | 🟡 có seed sản phẩm, danh mục, người bán, voucher (Development); chưa có kịch bản demo |

## 3. Pattern (mục 8 của kế hoạch)

| Pattern | Người | Trạng thái |
| :-- | :-- | :-- |
| Observer (EventBus) | A | ✅ nhiều handler thật: Inventory, Notification, Shipping |
| State | D | ✅ |
| Facade | D | ✅ `CheckoutFacade` |
| Strategy | C, D, E | ✅ voucher, chọn COD/Momo; 🟡 phí ship mới có 1 strategy cố định |
| Adapter | D, E | ✅ `MomoProvider`, `MockCarrierProvider` |
| Template Method | D | ✅ `PaymentProviderBase` |
| Abstract Factory | E | ✅ `IIntegrationKit` + Mock |
| Composite | B | ✅ `CategoryNode`/`ProductLeaf` + test |
| Decorator | C | ✅ `PriceDecorators` |
| Bridge | E | 🟡 có kênh (InApp, Mock) nhưng mới 1 loại tin (`OrderPlaced`) |

## 4. Việc còn lại

**Tài liệu và báo cáo (ngày 7, hạn 04/12)**

| Người | Hiện có | Còn thiếu |
| :-- | :-- | :-- |
| A | — | Development view (ranh giới module), mục đối chiếu Observer, slide |
| B | hướng dẫn + 3 sơ đồ | slide |
| C | `docs/cart-promotion/API.md`, `REVIEW.md` | sơ đồ Decorator/Strategy, mục đối chiếu pattern, slide |
| D | hướng dẫn, Process view, viva | slide |
| E | — | Deployment view, Use case, sơ đồ Bridge/Abstract Factory/Adapter, mục đối chiếu pattern, slide |

**Code**
1. E: thêm loại tin thứ hai cho Bridge (`OrderConfirmed`/giao hàng) và một strategy phí ship thứ hai.
2. C: trang quản trị voucher ở FE (API đã có).
3. D: rà E2E callback thanh toán trùng và hủy đơn hoàn kho.
4. Thêm các E2E trình duyệt giỏ/checkout và admin vào `frontend/e2e`.
5. Banner đầu trang đang ghi cứng mã DEMO10/DEMOSHIP trong i18n; không nên hiện ở môi trường khác Development.
6. Chuẩn bị kịch bản demo và phương án dự phòng (dữ liệu mẫu cố định, tài khoản mẫu).

**Đã làm ở 01/12 (A)**
- Tối ưu đăng nhập/đăng xuất: hệ số BCrypt cấu hình qua `Auth:BcryptWorkFactor` (Development = 10), cache kiểm tra khóa tài khoản 30 giây (xóa ngay khi khóa/mở khóa), CORS preflight max-age 10 phút, chuỗi kết nối `127.0.0.1`, FE bỏ lần gọi `/user/profile` thừa.
- Review PR #3–#13 có chạy thật; ghi chú ở `review-pr-*.md`.

**Cập nhật 02/12 (C+D)**
- Checkout xác thực claim bằng `ReserveAsync` trong transaction Order, lưu voucher code trên Order, chỉ consume tại `Confirmed`; hủy trước consume và bù trừ payment setup lỗi sẽ release.
- Thêm migration `AddOrderVoucherCode` (đã scaffold, chưa áp dụng), test vòng đời SQLite và hiển thị trạng thái voucher/lỗi trên FE.
- Còn giới hạn: callback `Paid=false` chưa phải trạng thái thất bại cuối cùng; chưa có xử lý payment expiry hoặc tự động giải phóng reservation hết hạn.

## 5. Đã có sẵn cho cả nhóm

- Hợp đồng lỗi/422 thống nhất BE–FE; phân trang dùng chung (`PageOptions`, `ToPageAsync`, `usePaginatedList`, `DataTable`, `GridView`).
- Tên bảng/cột `snake_case` tự động, có test bắt vi phạm.
- JWT trong cookie httpOnly, refresh token xoay vòng, khóa tài khoản có hiệu lực ngay.
- `ICurrentUser` để lọc theo `CustomerId`/`SellerId`.
- Bộ E2E trình duyệt `frontend/e2e` (`npm run e2e`).
- Test ranh giới module (NetArchTest) chạy trong CI.
- Dữ liệu mẫu Development: admin `admin@shop.local`, seller `seller@shop.local`, danh mục, sản phẩm, voucher DEMO10 và DEMOSHIP.
