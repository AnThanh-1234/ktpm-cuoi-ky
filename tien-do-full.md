# Tiến độ đầy đủ so với kế hoạch 7 ngày (cập nhật 04/12 — ngày 7)

**Nguồn:** `origin/main` gồm PR #3–#16 và nhánh `feature/final-polish` (A: trang admin voucher, sửa lỗi QA, tài liệu phần A).
**Ký hiệu:** ✅ đã merge vào `main` · 🟡 làm một phần · ⬜ chưa làm.
**Test:** `dotnet test` 202/202 đạt (xUnit, NetArchTest, E2E Ordering). E2E trình duyệt chạy lại trên PostgreSQL sạch: `auth` 25/25, `admin-users` 38/38, `catalog` 34/34, `admin-vouchers` 7/7, `checkout-fixes` 4/4; `cart-vouchers` và `voucher-wallet-live` đạt.
**Đã chạy thật trên PostgreSQL:** đăng nhập → sản phẩm biến thể → giỏ → voucher đã nhận → COD/MoMo mock → kho → thông báo → vận đơn → hủy đơn hoàn kho. Báo cáo QA của nhóm: `docs/qa-test-report.md`.

## 1. Tổng quan

| Hạng mục | Tiến độ | Ghi chú |
| :-- | :-- | :-- |
| Hạ tầng + Identity (A) | ✅ 100% | Có tài liệu `docs/part-a-architecture.md` (Development view, Observer, bảo mật) |
| Catalog + Inventory (B) | ✅ ~98% | Biến thể SKU, upload ảnh, đếm danh mục theo shop (PR #16), mã vận đơn ở trang seller |
| Cart + Promotion (C) | ✅ ~95% | Ví voucher gắn với đơn (giữ/dùng/nhả), admin voucher đã có giao diện |
| Ordering + Payment (D) | ✅ ~95% | Idempotency-Key, voucher theo vòng đời đơn, nút giả lập MoMo đã sửa |
| Shipping + Notification + Integration (E) | ✅ ~95% | Bridge hai loại tin, Strategy Fixed/Express; slide mới ở dạng HTML |
| Frontend | ✅ ~95% | Thêm trang `/admin/vouchers`; còn các nghiệp vụ mở rộng ở mục 4 |
| **Cả dự án (luồng demo)** | **~95%** | Phần còn lại chủ yếu là slide và báo cáo |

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
| 6 | D: E2E callback thanh toán trùng, hủy đơn hoàn kho | 🟡 chưa rà lại `OrderingE2ETests` |
| 6 | A: duyệt tests/Architecture xanh, kiểm tra CI | ✅ hiện xanh |
| 7 | Biểu đồ 4+1, mục đối chiếu pattern, slide | 🟡 xem mục 4 |
| 7 | Dữ liệu mẫu demo + phương án dự phòng | 🟡 có seed sản phẩm, danh mục, người bán, voucher (Development); chưa có kịch bản demo |

## 3. Pattern (mục 8 của kế hoạch)

| Pattern | Người | Trạng thái |
| :-- | :-- | :-- |
| Observer (EventBus) | A | ✅ nhiều handler thật: Inventory, Notification, Shipping |
| State | D | ✅ |
| Facade | D | ✅ `CheckoutFacade` |
| Strategy | C, D, E | ✅ voucher, chọn COD/Momo, phí ship Fixed/Express |
| Adapter | D, E | ✅ `MomoProvider`, `MockCarrierProvider` |
| Template Method | D | ✅ `PaymentProviderBase` |
| Abstract Factory | E | ✅ `IIntegrationKit` + Mock |
| Composite | B | ✅ `CategoryNode`/`ProductLeaf` + test |
| Decorator | C | ✅ `PriceDecorators` |
| Bridge | E | ✅ hai loại tin (`OrderPlaced`, `OrderConfirmed`) có thể gửi qua các channel |

## 4. Việc còn lại

**Tài liệu và báo cáo (hạn 04/12)**

| Người | Hiện có | Còn thiếu |
| :-- | :-- | :-- |
| A | `docs/part-a-architecture.md` | slide |
| B | hướng dẫn + 3 sơ đồ | slide |
| C | `docs/cart-promotion/*` | sơ đồ Decorator/Strategy, slide |
| D | hướng dẫn, Process view, viva | slide |
| E | `docs/part-e-architecture.md`, `docs/part-e-slides.html` | xác nhận định dạng slide nộp |

**Còn tồn tại (theo QA, chưa làm; không chặn demo)**
1. Chưa có trang `/admin/categories` và ô chọn vai trò Seller ở form đăng ký.
2. `/checkout` chưa cho khách chọn giao hàng Tiêu chuẩn/Hỏa tốc (đang chọn theo cấu hình `Shipping:FeeStrategy`).
3. Giỏ chưa chọn từng sản phẩm; `/checkout` chưa liệt kê hàng; chưa lọc giá/sắp xếp; `/orders` chưa phân trang.
4. Đánh bóng UI: BUG-05 (bảng hẹp), BUG-06 (z-index header), UX-02/03/05.
5. Callback thanh toán `Paid=false` chưa là trạng thái thất bại cuối cùng; chưa có hết hạn thanh toán (C và D đã ghi).

**Đã làm ở 04/12 (A)**
- Trang `/admin/vouchers` (tạo, sửa, xóa, bật/tắt, miễn phí ship), liên kết ở header Admin, E2E `admin-vouchers.mjs`.
- **Sửa lỗi thật của nút "Giả lập thanh toán thành công":** FE gửi `paid: true` (boolean) còn BE bind `Dictionary<string,string>` nên luôn trả 400; nay gửi chuỗi. Nút hiện mặc định khi AppMode=Mock (BE vẫn là cổng chặn).
- Định dạng tiền vi-VN (`998.000 ₫`) ở `/orders`, `/orders/[id]`, trang kết quả thanh toán; E2E `checkout-fixes.mjs`.
- BUG-01 (voucher sai ở checkout im lặng) **không tái hiện** trên `main` mới: thông báo lỗi hiện đúng (đã có E2E).
- Tài liệu phần A.

**Đã làm trước đó (A)**
- Tối ưu đăng nhập/đăng xuất (BCrypt cấu hình, cache khóa tài khoản 30 giây, CORS preflight, `127.0.0.1`, bỏ gọi profile thừa); review PR #3–#16 có chạy thật.

## 5. Đã có sẵn cho cả nhóm

- Hợp đồng lỗi/422 thống nhất BE–FE; phân trang dùng chung (`PageOptions`, `ToPageAsync`, `usePaginatedList`, `DataTable`, `GridView`).
- Tên bảng/cột `snake_case` tự động, có test bắt vi phạm.
- JWT trong cookie httpOnly, refresh token xoay vòng, khóa tài khoản có hiệu lực ngay.
- `ICurrentUser` để lọc theo `CustomerId`/`SellerId`.
- Bộ E2E trình duyệt `frontend/e2e` (`npm run e2e`).
- Test ranh giới module (NetArchTest) chạy trong CI.
- Dữ liệu mẫu Development: admin `admin@shop.local`, seller `seller@shop.local`, danh mục, sản phẩm, voucher DEMO10 và DEMOSHIP.

## Bổ sung (05/12): module Review (A)

A thêm module **Review** (đánh giá sản phẩm): BE đầy đủ (entity, migration `AddReviews`, service, handler Observer, 2 controller), FE (khối đánh giá ở trang chi tiết sản phẩm), 11 test đơn vị/API mới (tổng 214 đạt), E2E `reviews.mjs` 10/10. Chi tiết: `docs/part-a-review-module.md`. Có thêm `IPurchaseVerifier` vào `Ordering/Contracts` (thêm mới, không sửa logic của D).
