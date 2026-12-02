# Báo Cáo Kiểm Thử Toàn Diện & Rà Soát Nghiệp Vụ (`main`)

- **Ngày kiểm thử:** 02/12/2026
- **Nhánh / Commit kiểm thử:** `main` tại `2ac6ac5` *(bao gồm PR #1–#14)*
- **Môi trường kiểm thử:**
  - Database: PostgreSQL 16 (Docker `ecommerce-postgres`, `localhost:5432`)
  - Backend: .NET 10 (`http://localhost:5119`)
  - Frontend: Next.js 16 (`http://localhost:4000`)
  - Trình duyệt kiểm thử: Playwright / Chromium & Edge

---

## 1. Tổng Kết Kết Quả Kiểm Thử Tự Động

| Hạng mục | Lệnh chạy | Kết quả | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Backend Unit & Integration Tests** | `dotnet test backend/tests/Ecommerce.Tests/Ecommerce.Tests.csproj` | **PASS — 186 / 186** | 0 failed, 0 skipped (bao gồm NetArchTest, `CatalogTests`, `OrderingE2ETests`, `OrderConfirmedNotificationHandlerTests`, `IntegrationMockTests`) |
| **Frontend i18n Codegen** | `npm --prefix frontend run gen-lang` | **PASS** | Sinh `src/i18n/lang.ts` thành công |
| **Frontend TypeScript Check** | `npx tsc --noEmit` | **PASS — 0 errors** | Không lỗi kiểu dữ liệu |
| **Frontend ESLint** | `npm --prefix frontend run lint` | **PASS — 0 errors** | 0 errors, 197 warnings sẵn có |
| **E2E — Đăng ký & Đăng nhập** | `node frontend/e2e/auth.mjs` | **PASS — 25 / 25** | Bao gồm hover Avatar menu, khóa tài khoản, đa ngôn ngữ, trang 404 |
| **E2E — Quản trị người dùng** | `node frontend/e2e/admin-users.mjs` | **PASS — 38 / 38** | Bảng/Lưới, lọc vai trò, khóa/mở khóa, đổi ngôn ngữ |
| **E2E — Danh mục & Seller** | `node frontend/e2e/catalog.mjs` | **PASS — 34 / 34** | Tìm kiếm/danh mục trên Header, biến thể, tồn kho, CRUD sản phẩm Seller |

**Tổng tự động hóa:** **283 / 283** kiểm tra đạt (186 Backend + 97 E2E Frontend), **0 lỗi compile/lint**, **0 lỗi console JS chưa bắt**.

---

## 2. Kết Quả Kiểm Thử Thao Tác Trực Tiếp Trên Giao Diện

### 2.1. Luồng Khách Vãng Lai (Guest)

| # | Kịch bản kiểm thử | Kết quả | Chi tiết quan sát |
| :-: | :--- | :-: | :--- |
| 1 | Mở trang chủ `/` | **PASS** | Header 2 tầng `#ee4d2d`, không còn hardcode `DEMO10`/`DEMOSHIP`; lưới hiển thị `15` sản phẩm/trang (`1-15 / 17`), tab danh mục gạch chân; `GET /categories` gọi đúng 1 lần qua SWR (`200 OK`), không bị abort. |
| 2 | Xem chi tiết sản phẩm `/products/[id]` | **PASS** | Đủ gallery ảnh, giá, tồn kho, chọn biến thể SKU (`Size: M/L` cập nhật giá & tồn kho đúng), thẻ Shop (`Cửa hàng mẫu`), Chi tiết & Mô tả, Top sản phẩm của Shop; ghi chú vận chuyển không hardcode `DEMOSHIP`. |
| 3 | Bấm **Xem Shop** → `/?sellerId=...` → **Xem tất cả** | **PASS** | Hiện banner thông tin Shop (`Cửa hàng mẫu`, `11 sản phẩm`) và lọc đúng 11 sản phẩm của shop; bấm **Xem tất cả** quay lại đủ 17 sản phẩm. *(Lưu ý nhỏ: số đếm trên tab danh mục vẫn là tổng toàn sàn).* |
| 4 | Bấm **Mua ngay** khi chưa đăng nhập | **PASS** | Tự động chuyển sang `/login?redirect=%2Fproducts%2F...`. |

### 2.2. Luồng Khách Hàng (Customer)

| # | Kịch bản kiểm thử | Kết quả | Chi tiết quan sát |
| :-: | :--- | :-: | :--- |
| 5 | Đăng ký tài khoản mới (`QA Audit` / `qa.audit.main@test.local`) | **PASS** | `POST /auth/register` thành công, tự đăng nhập và về trang chủ. |
| 6 | Header Customer: Chuông + Giỏ hàng + Hover Avatar + `/profile` | **PASS** | Hover Avatar hiện menu (`Hồ sơ của tôi`, `Đơn mua`, `Đăng xuất`). Click Avatar vào `/profile`, 3 tab (`Hồ sơ của tôi`, `Địa chỉ giao hàng`, `Thanh toán & Ngân hàng`) hoạt động tốt (có khung chờ mở rộng). |
| 7 | Thêm 2 sản phẩm vào giỏ hàng | **PASS** | Thêm `Giày thể thao` & `Áo thun cotton` → Badge Giỏ hàng trên Header tăng trực tiếp `0 → 1 → 2`. |
| 8 | Thao tác trên `/cart` (`+`, `−`, kiểm tra chọn sản phẩm) | **PASS (thiếu nghiệp vụ)** | Tăng/giảm số lượng cập nhật tạm tính (`998.000 ₫ → 1.197.000 ₫ → 998.000 ₫`) và badge Header đúng. **Chưa có checkbox tích chọn sản phẩm cần đặt.** |
| 9 | `/checkout`: Áp mã `DEMO10`, mã sai `INVALID999`, `DEMOSHIP`, đặt đơn `COD` | **FAIL (lỗi UX mã sai)** | - `DEMO10` hoạt động: giảm `99.800 ₫`, tổng dự kiến `928.200 ₫`.<br>- **`INVALID999` (LỖI)**: BE trả `422` (`Voucher không hợp lệ hoặc đã hết hạn.`) nhưng **UI không hiển thị bất kỳ thông báo lỗi nào**.<br>- `DEMOSHIP` + `COD` tạo đơn `#9fe821c8` thành công (`998.000 ₫`). **Chưa có bảng tóm tắt sản phẩm sắp đặt trên `/checkout`.** |
| 10 | `NotificationBell` sau khi đặt đơn | **PASS (lưu ý nhỏ)** | Hiện thông báo `Đơn hàng #9fe821c8 đã được tạo. Tổng tiền: 998.000 ₫.`, bấm vào gọi `POST .../read` (`200 OK`) và giảm badge `1 → 0`. *(Badge chưa tự refresh ngay khi chuyển sang trang kết quả, chỉ cập nhật khi bấm mở chuông hoặc tải lại trang).* |
| 11 | Xem `/orders`, `/orders/[id]` và **Hủy đơn hàng** | **PASS** | Đơn `#9fe821c8` hiển thị đầy đủ chi tiết; bấm **Hủy đơn hàng** → xác nhận → chuyển sang trạng thái `Cancelled`. |
| 12 | Đặt đơn `COD` thứ 2 (`#52d41f52`) để Seller xử lý | **PASS** | Tạo đơn `Giày thể thao` (`829.000 ₫`, `Pending`). |
| 13 | Đặt đơn **MoMo (mô phỏng)** (`#d52e9d85`) | **GAP (thiếu nút mock ở dev mặc định)** | Tạo đơn thành công, hiện `mock://momo/pay/d52e9d85...`, nhưng **không hiện nút "Giả lập thanh toán thành công"** do thiếu biến môi trường `NEXT_PUBLIC_APP_MODE=Mock` trong cấu hình dev mặc định. |
| 14 | Đăng xuất qua menu Hover Avatar | **PASS** | Đăng xuất sạch, quay về giao diện khách. |

### 2.3. Luồng Người Bán (Seller)

| # | Kịch bản kiểm thử | Kết quả | Chi tiết quan sát |
| :-: | :--- | :-: | :--- |
| 15 | Đăng nhập Seller (`seller@shop.local`) | **PASS** | Header hiện `NotificationBell`, `Sản phẩm của tôi`, `Đơn hàng của shop`, `Cửa hàng mẫu`, `Đăng xuất` (không hiện giỏ/avatar của Customer). |
| 16 | `/seller/products` & Form Sửa sản phẩm | **PASS** | Thanh lọc + số sản phẩm + nút `Thêm sản phẩm` thẳng hàng; form sửa biến thể căn phẳng `42px`. |
| 17 | `/seller/orders`: Xem chi tiết & **Xác nhận** đơn `#52d41f52` | **PASS (thiếu `trackingId`)** | Bấm **Xác nhận** → đổi trạng thái sang `Đã xác nhận`, nút chuyển thành `Giao hàng`, Backend sinh mã vận đơn `MOCK-52d41f52...`. **Tuy nhiên `/seller/orders` chưa hiển thị `Mã vận đơn` trên bảng hay modal chi tiết.** |
| 18 | Kiểm tra thông báo `OrderConfirmed` (PR #14) bên Customer | **PASS** | Đăng nhập lại `QA Audit` → `NotificationBell` nhận đúng thông báo `Đơn hàng #52d41f52 đã được xác nhận để giao.`; `/orders/52d41f52...` hiển thị trạng thái `Confirmed` và `Mã vận đơn: MOCK-52d41f52c33e40d0b45714414fab697e`. |

### 2.4. Luồng Quản Trị Viên (Admin), Phân Quyền & Đa Ngôn Ngữ

| # | Kịch bản kiểm thử | Kết quả | Chi tiết quan sát |
| :-: | :--- | :-: | :--- |
| 19 | `/admin/users` | **PASS** | Bảng & Lưới hoạt động tốt, lọc vai trò `Người bán` chuẩn (`11 người dùng`). *(Ô `Vai trò` ban đầu hiển thị trống trước khi chọn).* |
| 20 | `/admin/products` | **PASS** | Thanh lọc thẳng hàng (`17 sản phẩm`), hiển thị danh sách sản phẩm và trạng thái rõ ràng. |
| 21 | `/admin/orders` & Modal Chi tiết đơn | **PASS** | Danh sách đơn + modal chi tiết hiển thị đầy đủ trạng thái, địa chỉ, sản phẩm, `Mã vận đơn: MOCK-52d41f52...`. |
| 22 | Kiểm tra `/admin/vouchers`, `/admin/categories` & RBAC `/403` | **PASS (404 theo hiện trạng)** | `/admin/vouchers` và `/admin/categories` trả trang `404` tùy biến sạch đẹp (chưa có trang FE). Admin truy cập `/seller/orders` bị chặn sang `/403` chuẩn. |
| 23 | Chuyển đổi ngôn ngữ `Tiếng Việt` ↔ `English` | **PASS** | Chuyển sang `/en/...` và quay lại `/` hoạt động tốt, lưu ngôn ngữ vào hồ sơ người dùng. |

---

## 3. Danh Sách Lỗi & Vấn Đề Giao Diện / UX Phát Hiện Được

### Mức độ Cao / Trung bình (Nên ưu tiên sửa trước khi demo)

| ID | Mức độ | Vị trí | Mô tả lỗi & Nguyên nhân gốc | Hướng xử lý đề xuất |
| :-: | :-: | :--- | :--- | :--- |
| **BUG-01** | **Cao** | `frontend/src/app/[locale]/(main)/checkout/page.tsx:64-66` | Nhập mã voucher không hợp lệ (`INVALID999`) → API `POST /promotions/apply` trả `422` nhưng **UI hoàn toàn im lặng**, không hiện thông báo lỗi. Nguyên nhân: `catch {}` bỏ qua lỗi vì giả định `apiClient` sẽ bật dialog, nhưng `apiClient` mặc định để từng form tự xử lý lỗi `422`. | Bắt lỗi `422` bằng `parseApiError(err)` / `handleUnprocessableErrors` và truyền `msgError={voucherError}` trực tiếp vào ô `<Input label="Mã giảm giá" />`. |
| **BUG-02** | **Cao** | `frontend/src/app/[locale]/(main)/checkout/result/[id]/page.tsx:26-28` | Không hiện nút **"Giả lập thanh toán thành công"** cho đơn MoMo trên môi trường dev mặc định vì code kiểm tra `process.env.NEXT_PUBLIC_APP_MODE === 'Mock'`, nhưng dự án chưa cung cấp `.env.development` / `.env.local` có biến này. | Bổ sung `NEXT_PUBLIC_APP_MODE=Mock` vào `frontend/.env.development` (hoặc cho phép bật mặc định ở `NODE_ENV === 'development'` khi `order.paymentUrl?.startsWith('mock://')`). |
| **BUG-03** | **Trung bình** | `frontend/src/app/[locale]/(main)/seller/orders/page.tsx:182-211` | Seller xác nhận đơn xong nhưng bảng và modal **Chi tiết đơn** của Seller **không hiển thị `Mã vận đơn` (`trackingId`)**, dù API `SellerOrderResponse` đã trả trường này (Customer và Admin đều đã hiện). | Bổ sung khối hiển thị `so.selected.trackingId` (khi có) trong `metaGrid` của modal chi tiết đơn ở `/seller/orders`. |
| **BUG-04** | **Trung bình** | `frontend/src/app/[locale]/(main)/orders/page.tsx`, `orders/[id]/page.tsx`, `checkout/result/[id]/page.tsx` | Định dạng tiền tệ dùng `toLocaleString()` (ra dấu phẩy `998,000` và thiếu ký hiệu `₫` ở `/checkout/result/[id]`), không đồng bộ với `formatMoney()` (`998.000 ₫`) dùng ở các trang khác. | Thay tất cả `toLocaleString()` hiển thị tiền tệ bằng helper `formatMoney(...)`. |
| **BUG-05** | **Trung bình** | `frontend/src/components/table/_styles.ts` | Bảng dùng `tableLayout: 'fixed'` nhưng không đặt `minWidth` mặc định nên ở chiều rộng màn hình tablet/hẹp (`< 900px`), tên sản phẩm, chip trạng thái và nút thao tác bị cắt ngắn (`Đã xác ...`, `Chi...`). | Đặt `minWidth: pxToRem(760)` (hoặc `tableLayout: 'auto'` khi không truyền width cột) để bảng cuộn ngang mượt thay vì bóp méo chữ trên màn hình hẹp. |
| **BUG-06** | **Trung bình** | `frontend/src/components/header/_styles.ts` vs MUI Dialog | Khi mở modal (ví dụ Sửa sản phẩm, Chi tiết đơn Admin), thanh Header (`zIndex: 100`) đôi khi chồng cảm quan hoặc không nhất quán với overlay ở một số dialog; và ở `seller/orders` trên màn hình hẹp cần kiểm tra thêm padding đầu trang. | Đảm bảo Header có `zIndex: 100` thấp hơn `MuiModal` (`1300`) và kiểm tra `PageLayout` top spacing đồng nhất trên mọi trang. |

### Mức độ Thấp (Cải thiện đánh bóng UI/UX)

| ID | Mức độ | Vị trí | Mô tả |
| :-: | :-: | :--- | :--- |
| **UX-01** | Thấp | `cart/page.tsx`, `orders/[id]/page.tsx`, `seller/orders/page.tsx`, `admin/orders/page.tsx` | Giá tiền tổng dùng `<Typography variant="h6">` đang có cỡ chữ nhỏ hơn nhãn `t2` kế bên trong theme typography tùy biến → nên set rõ `fontSize: '1.1rem', fontWeight: 700, color: '#ee4d2d'`. |
| **UX-02** | Thấp | `components/notification-bell/_use-notification-bell.ts` | Badge chuông thông báo chưa tự cập nhật ngay sau khi đặt hàng xong (phải bấm mở chuông hoặc reload mới gọi lại `GET /notifications`). Nên lắng nghe sự kiện tương tự `notifyCartUpdated()` (ví dụ `notifyNotificationsUpdated()`). |
| **UX-03** | Thấp | `frontend/src/app/[locale]/(main)/admin/users/page.tsx` | Ô chọn `Vai trò` hiển thị ô trống khi giá trị là `''` (tất cả) thay vì hiện rõ `"Tất cả vai trò"`. |
| **UX-04** | Thấp | `frontend/src/app/[locale]/(main)/(home)/page.tsx` | Khi đang xem riêng 1 Shop (`/?sellerId=...`), số đếm trong tab danh mục phía trên vẫn là tổng toàn sàn (`Điện tử (13)`) thay vì số sản phẩm thuộc Shop đó. |
| **UX-05** | Thấp | `frontend/src/app/[locale]/(main)/checkout/page.tsx` | Nhãn `Địa chỉ giao hàng` chưa gắn `htmlFor`/`id` trực tiếp với input nên công cụ accessibility (`getByLabel`) không nhận diện được. |

---

## 4. Rà Soát Các Nghiệp Vụ Còn Thiếu So Với Hệ Thống TMĐT Hoàn Chỉnh

### 4.1. Nhóm A — Backend ĐÃ CÓ API, Frontend CHƯA CÓ Giao Diện

| # | Nghiệp vụ | Trạng thái BE | Trạng thái FE | Mức độ ưu tiên |
| :-: | :--- | :--- | :--- | :-: |
| 1 | **Quản lý Voucher (Admin)** | ✅ Đã có đủ CRUD `GET/POST/PUT/DELETE /admin/vouchers` | ❌ Chưa có trang `/admin/vouchers` (404) & chưa có nút trên Header Admin | **Cao** *(đã ghi trong `tien-do-full.md`)* |
| 2 | **Quản lý Danh mục (Admin)** | ✅ Đã có `POST/DELETE /admin/categories` | ❌ Chưa có trang `/admin/categories` (404) | **Trung bình** |
| 3 | **Đăng ký tài khoản Người bán (`Seller`)** | ✅ `POST /auth/register` hỗ trợ `role: Customer \| Seller` | ❌ Form `/register` chưa có ô chọn vai trò (chỉ đăng ký được `Customer`) | **Trung bình** |
| 4 | **Chọn gói vận chuyển (Tiêu chuẩn / Hỏa tốc)** | 🟡 PR #14 đã thêm `ExpressShippingFeeStrategy` nhưng cấu hình tĩnh trong `appsettings.json` | ❌ `/checkout` chưa cho khách chọn phương thức giao hàng | **Thấp / Mở rộng** |

### 4.2. Nhóm B — Nghiệp Vụ Mua Hàng & Người Dùng CÒN THIẾU (Cần Bổ Sung Cả BE & FE)

| # | Nghiệp vụ còn thiếu | Hiện trạng & Tác động thực tế | Phạm vi cần bổ sung |
| :-: | :--- | :--- | :--- |
| **1** | **Tích chọn sản phẩm cần đặt trong Giỏ hàng (`/cart` → `/checkout`)** | Hiện `/cart` không có checkbox chọn từng sản phẩm / chọn tất cả. Bấm **Đặt hàng** luôn đặt và xóa **toàn bộ** giỏ hàng.<br>**Hệ quả kèm theo:** Nút **Mua ngay** ở `/products/[id]` thêm món vào giỏ rồi đẩy sang `/checkout` sẽ vô tình đặt luôn các món đang có sẵn trong giỏ! | - **BE**: Thêm `items?: [{ productId, variantId }]` (tùy chọn, tương thích ngược) vào `CheckoutRequest` & `ApplyPromotionRequest`; thêm `RemoveItemsAsync` vào `ICartService` để chỉ xóa các món đã đặt và giữ lại món chưa chọn.<br>- **FE**: Thêm checkbox "Chọn tất cả" + từng dòng trên `/cart`, tính tổng theo các món đã tích, truyền danh sách chọn sang `/checkout` (và tách riêng món khi bấm **Mua ngay**). |
| **2** | **Hiển thị danh sách sản phẩm & tổng tiền hàng trên `/checkout`** | Trang `/checkout` hiện chỉ có ô nhập Địa chỉ, chọn Thanh toán, nhập Mã giảm giá — người mua **không thấy danh sách món sắp thanh toán, tiền hàng tạm tính và phí ship** nếu không bấm áp voucher. | - **FE**: Tải giỏ hàng (hoặc các món đã chọn) hiển thị khung **Tóm tắt đơn hàng** (danh sách món, phân loại, SL, đơn giá, tạm tính, phí ship, giảm giá, tổng thanh toán) trước khi bấm **Tạo đơn hàng**. |
| **3** | **Hoàn thiện trang Tài khoản khách hàng (`/profile`)** | Trang `/profile` hiện mới hiển thị thông tin cơ bản (chỉ đọc) + khung chờ cho Địa chỉ & Thanh toán. | - **BE + FE**: API & form cập nhật họ tên / đổi mật khẩu; Sổ địa chỉ giao hàng (CRUD + đặt mặc định tự điền ở `/checkout`); Lưu phương thức thanh toán ưu tiên. |
| **4** | **Lọc theo giá & sắp xếp sản phẩm trên trang chủ** | Mới có tìm theo từ khóa, danh mục, shop; chưa có lọc khoảng giá (min–max) và sắp xếp (Mới nhất / Giá tăng dần / Giá giảm dần). | - **BE (`Catalog`) + FE (`Home`)**: Thêm `minPrice`, `maxPrice`, `sortBy` vào `ProductListQuery` và thanh sắp xếp kiểu Shopee trên trang chủ. |
| **5** | **Tìm kiếm, lọc trạng thái & phân trang đầy đủ cho Đơn hàng** | `/orders` của Customer đang gọi cố định `take: 50` không có phân trang; cả 3 trang `/orders`, `/seller/orders`, `/admin/orders` chưa có bộ lọc theo trạng thái đơn (`Pending`, `Confirmed`, `Shipping`, ...) hoặc tìm mã đơn. | - **BE (`Ordering`) + FE**: Thêm `status`, `keyword` vào `OrderListQuery` và thanh tab trạng thái đơn hàng trên FE. |
| **6** | **Tương tác & mở rộng TMĐT (hậu kỳ / nâng cao)** | - Chưa có **Đánh giá & sao sản phẩm (Review/Rating)**.<br>- Chưa có **Yêu thích (Wishlist)**.<br>- Nút **Chat ngay** trên thẻ Shop mới là placeholder; các chỉ số Shop (tỉ lệ phản hồi, thời gian phản hồi) là giao diện tĩnh.<br>- `NotificationBell` chưa có **"Đánh dấu đã đọc tất cả"** và chưa bấm vào thông báo để mở thẳng `/orders/[id]`.<br>- Chưa có nút **"Mua lại"** trên đơn đã giao/đã hủy; Seller chưa tự ẩn/hiện sản phẩm của mình và chưa có thống kê doanh thu. | Ưu tiên theo lộ trình sau khi hoàn tất các mục cốt lõi (1–5) ở trên. |

---

## 5. Phân Công Công Việc Tiếp Theo & Fix Bug Theo Thành Viên

> Phân công bám sát chủ sở hữu module trong `tien-do-full.md` (`A`: Hạ tầng/Identity · `B`: Catalog/Inventory/Storefront · `C`: Cart/Promotion · `D`: Ordering/Payment · `E`: Shipping/Notification/Admin). Mỗi người tạo nhánh mới từ `main` (`2ac6ac5`) để tránh conflict.

| Thành viên | Nhóm Fix Bug (Ưu tiên 1 — Làm ngay) | Nhóm Tính Năng & E2E (Ưu tiên 2) | Tài liệu / Báo cáo (Ưu tiên 3) |
| :-: | :--- | :--- | :--- |
| **A**<br>*(Identity & Shared UI)* | - **`BUG-05`**: Thêm `minWidth` cho `DataTable` (`components/table/_styles.ts`) để bảng không cắt chữ ở màn `< 900px`.<br>- **`BUG-06`**: Kiểm tra z-index Header vs MUI Dialog và top padding `PageLayout`.<br>- **`UX-03`**: Sửa Select `Vai trò` ở `/admin/users` hiển thị `"Tất cả vai trò"` thay vì ô trống. | - Thêm tùy chọn đăng ký vai trò **Người bán (`Seller`)** trên `/register` (BE đã mở sẵn `Roles.SelfRegistrable`).<br>- Hoàn thiện phần **Hồ sơ cá nhân** trên `/profile` (sửa họ tên, đổi mật khẩu) & Sổ địa chỉ người dùng nếu tích hợp trong Identity.<br>- Dọn kịch bản demo & tài khoản mẫu cố định. | - Development view (ranh giới module), mục đối chiếu Observer, slide phần A. |
| **B**<br>*(Catalog, Inventory & Storefront)* | - **`BUG-03`**: Hiển thị `Mã vận đơn` (`trackingId`) trong modal chi tiết đơn ở `/seller/orders`.<br>- **`UX-01`**: Chỉnh cỡ chữ tổng tiền ở `/seller/orders` đồng bộ với toàn hệ thống.<br>- **`UX-04`**: Đồng bộ số đếm sản phẩm trong tab danh mục khi đang xem riêng 1 Shop (`/?sellerId=...`). | - Tạo trang **`/admin/categories`** (nối API `POST/DELETE /admin/categories` đã có ở BE) + thêm link vào Header Admin.<br>- Phối hợp với **C & D** cập nhật nút **Mua ngay** trên `/products/[id]` để chỉ checkout đúng sản phẩm vừa bấm.<br>- *(Mở rộng)* Thêm lọc theo khoảng giá (`minPrice`/`maxPrice`) & sắp xếp trên trang chủ. | - Slide báo cáo phần B (hướng dẫn & 3 sơ đồ đã xong). |
| **C**<br>*(Cart & Promotion)* | - **`BUG-01`** *(phối hợp D)*: Xử lý lỗi `422` khi áp voucher sai trên `/checkout`.<br>- **`UX-01`**: Chỉnh cỡ chữ `Tạm tính` trên `/cart`. | - **Tạo trang `/admin/vouchers`** (nối CRUD `GET/POST/PUT/DELETE /admin/vouchers` đã có ở BE) + đăng ký vào `ROLE_NAV_REGISTRY` trên Header Admin.<br>- **Tính năng tích chọn sản phẩm đặt hàng** *(phần Cart & Promotion)*:<br>&nbsp;&nbsp;• BE `ICartService`: thêm `RemoveItemsAsync` (chỉ xóa các món đã đặt, giữ món chưa chọn).<br>&nbsp;&nbsp;• BE `PromotionPreviewService`: nhận tùy chọn `items?: [{ productId, variantId }]` (tương thích ngược).<br>&nbsp;&nbsp;• FE `/cart`: thêm checkbox **Chọn tất cả** + từng sản phẩm, tính tổng theo các món đã chọn, truyền danh sách chọn sang `/checkout`. | - Sơ đồ Decorator/Strategy, mục đối chiếu pattern, slide phần C. |
| **D**<br>*(Ordering & Payment)* | - **`BUG-01`**: Bắt lỗi `422` bằng `parseApiError` và hiện `msgError` ngay dưới ô Mã giảm giá ở `/checkout`.<br>- **`BUG-02`**: Khai báo `NEXT_PUBLIC_APP_MODE=Mock` trong `frontend/.env.development` (hoặc bật theo `mock://` ở dev) để nút **"Giả lập thanh toán thành công"** MoMo hiện sẵn.<br>- **`BUG-04` & `UX-01`**: Thay `toLocaleString()` bằng `formatMoney()` và tăng cỡ chữ tổng tiền ở `/orders`, `/orders/[id]`, `/checkout/result/[id]`.<br>- **`UX-05`**: Gắn chuẩn `htmlFor`/`id` cho nhãn `Địa chỉ giao hàng`. | - **Tính năng tích chọn sản phẩm đặt hàng** *(phần Ordering & Checkout)*:<br>&nbsp;&nbsp;• BE `CheckoutRequest` & `CheckoutFacade`: nhận tùy chọn `items?: [{ productId, variantId }]` (nếu null giữ nguyên hành vi đặt toàn bộ giỏ); chỉ trừ kho, tính tiền và gọi `cartService.RemoveItemsAsync` cho đúng các món được chọn.<br>&nbsp;&nbsp;• FE `/checkout`: bổ sung khung **Tóm tắt sản phẩm sắp đặt** (danh sách món, phân loại, SL, tạm tính, phí ship, giảm giá, tổng thanh toán).<br>- Rà E2E callback thanh toán trùng & hủy đơn hoàn kho; bổ sung E2E trình duyệt `frontend/e2e/checkout.mjs`.<br>- *(Mở rộng)* Lọc trạng thái & phân trang cho `/orders`. | - Slide báo cáo phần D (Process view, viva, hướng dẫn đã xong). |
| **E**<br>*(Shipping, Notification & Admin)* | - **`UX-02`**: Cho `NotificationBell` lắng nghe sự kiện `ecommerce:notifications-updated` (phát khi đặt đơn/xác nhận đơn) để cập nhật badge tức thì không cần mở chuông hay F5.<br>- **`UX-01`**: Đồng bộ cỡ chữ `Tổng tiền` trong modal `/admin/orders`. | - Nâng cấp `NotificationBell`: bấm vào thông báo nhảy thẳng sang `/orders/[id]`; thêm nút **"Đánh dấu đã đọc tất cả"**.<br>- Bổ sung E2E trình duyệt cho cụm Admin (`/admin/products`, `/admin/orders`, `NotificationBell`).<br>- *(Mở rộng)* Cho khách chọn gói giao hàng **Tiêu chuẩn / Hỏa tốc** (`Fixed` / `Express`) ở `/checkout` thay vì cố định trong `appsettings.json`. | - Hoàn thiện đúng định dạng slide nộp từ `docs/part-e-slides.html`. |

---

## 6. Thứ Tự Phối Hợp & Tiêu Chí Chốt Trước Khi Demo

1. **Đợt 1 — Fix bug nhanh (A, B, C, D, E làm song song, ~30 phút):**
   - Khắc phục dứt điểm `BUG-01` → `BUG-06` và `UX-01` → `UX-05` để luồng demo mượt và không còn lỗi UX rõ ràng.
2. **Đợt 2 — Bổ sung nghiệp vụ còn thiếu quan trọng nhất:**
   - **C + D (+ B cho nút Mua ngay)** phối hợp triển khai **Tích chọn sản phẩm đặt hàng trong giỏ + Tóm tắt `/checkout`** theo hợp đồng chung `CheckoutItemKey(productId, variantId?)` *(tùy chọn, không phá vỡ test cũ)*.
   - **C** làm trang `/admin/vouchers`, **B** làm trang `/admin/categories`.
3. **Đợt 3 — Chốt kiểm thử & tài liệu (trước hạn 04/12):**
   - Trước khi merge mỗi PR bắt buộc pass: `dotnet test` (0 fail), `npx tsc --noEmit` (0 error), `npm run lint` (0 error), `npm run e2e` (đạt 100%).
   - Chốt kịch bản demo chuẩn trên PostgreSQL + dữ liệu mẫu cố định + slide báo cáo nhóm.

