# Yêu cầu tối ưu hiệu năng Đăng nhập, Đăng ký và Hạ tầng dùng chung

> **Bối cảnh:** Các điểm nghẽn khi lưu sản phẩm/biến thể ở Catalog & Inventory (phần **B**) đã được tối ưu xong. Tài liệu này tổng hợp các điểm nghẽn còn lại ảnh hưởng đến tốc độ **đăng nhập, đăng ký** và **độ trễ chung của mọi request** thuộc phần **Hạ tầng dùng chung + Identity (BE)** và **Auth / Dev config (FE)**.

**File liên quan:**
- **Backend:**
  - `backend/src/Ecommerce.Api/Program.cs`
  - `backend/src/Ecommerce.Api/appsettings.json` / `appsettings.Development.json`
  - `backend/src/Ecommerce.Api/Modules/Identity/IdentityModule.cs`
  - `backend/src/Ecommerce.Api/Modules/Identity/Services/AuthService.cs`
  - `backend/src/Ecommerce.Api/Modules/Identity/Services/UserAdminService.cs`
- **Frontend:**
  - `frontend/package.json`
  - `frontend/next.config.ts`
  - `frontend/src/shared/hooks/use-session-init.ts`
  - `frontend/src/app/[locale]/(main)/login/_use-login.ts`
  - `frontend/src/app/[locale]/(main)/register/_use-register.ts`

---

## 1. Tối ưu luồng Đăng nhập & Đăng ký

### 1.1. Cấu hình `BCrypt` workFactor theo môi trường
- **Hiện trạng:** `AuthService.RegisterAsync` (`L34`) và `AuthService.LoginAsync` (`L47`) đang dùng `BCrypt.HashPassword` / `BCrypt.Verify` với `workFactor` mặc định là `11` (2048 vòng lặp) và chạy trực tiếp trên request thread. Ở chế độ `Debug` hoặc máy cấu hình thấp, riêng bước BCrypt tốn khoảng **200–600ms+**.
- **Yêu cầu:**
  - Cho phép cấu hình `Auth:BcryptWorkFactor` (mặc định Production là `11`, Development có thể đặt `8` hoặc `9` trong `appsettings.Development.json` để tăng tốc quá trình phát triển và chạy E2E).
  - *Lưu ý:* `BCrypt.Verify` tự đọc `workFactor` lưu trong chuỗi hash cũ nên không làm hỏng các tài khoản đã tạo trước đó.

### 1.2. Tránh gọi thừa `GET /user/profile` ngay sau khi Đăng nhập / Đăng ký
- **Hiện trạng:**
  - `POST /auth/login` và `POST /auth/register` đã trả về đầy đủ `res.data.user`.
  - Tuy nhiên, khi `dispatch(setDataLogged(res.data))` cập nhật `isLogged` và `userInfo`, hook `useSessionInit` (`frontend/src/shared/hooks/use-session-init.ts`, `L45-L78`) vẫn tự động gọi thêm 1 request `GET /user/profile` dư thừa.
  - Ngoài ra, khối `finally` ở `_use-login.ts` (`L161`) và `_use-register.ts` (`L135`) đang giữ overlay loading thêm `100ms` qua `setTimeout(() => dispatch(hideLoading()), 100)`.
- **Yêu cầu:**
  - Bổ sung cơ chế đánh dấu (flag/ref trong `shared.slice` hoặc `useSessionInit`) khi `userInfo` vừa được nạp trực tiếp từ login/register để bỏ qua lần gọi `GET /user/profile` dư thừa ngay sau đó (vẫn giữ hành vi gọi `/user/profile` khi F5 tải lại trang hoặc khi `localStorage` trống).
  - Rà soát và bỏ `setTimeout(..., 100)` ở `hideLoading()` nếu không còn cần thiết để tránh cảm giác khựng sau khi API đã trả kết quả.

### 1.3. Tối ưu tốc độ chuyển trang ở môi trường dev Frontend
- **Hiện trạng:** `frontend/package.json` (`L7`) đang chạy `cross-env PORT=4000 TURBO=0 next dev` (tắt Turbopack, dùng Webpack). Khi điều hướng sau đăng nhập/đăng ký (`pushScreen(...)`), Next.js biên dịch route + `@mui/material` on-demand rất chậm (có thể mất vài giây trên Windows).
- **Yêu cầu:**
  - Kiểm tra lại lý do tắt Turbopack (`TURBO=0`). Nếu Next.js 16 đã tương thích ổn định với `next-intl` và MUI, bật lại Turbopack cho `start:dev`.
  - Bổ sung `experimental: { optimizePackageImports: ['@mui/material'] }` trong `frontend/next.config.ts` để giảm thời gian bundle/compile mỗi lần chuyển trang.

---

## 2. Tối ưu Hạ tầng dùng chung cho mọi request

### 2.1. Cache trạng thái `IsLocked` trong `JwtBearerEvents.OnTokenValidated`
- **Hiện trạng:** Trong `IdentityModule.cs` (`L55-L71`), **mọi** request có đăng nhập đều thực hiện 1 câu truy vấn `SELECT is_locked FROM users WHERE id = @id` trước khi đi vào controller.
- **Yêu cầu:**
  - Cache trạng thái tồn tại / `IsLocked` theo `userId` bằng `IMemoryCache` (ví dụ TTL ngắn 30–60 giây).
  - Trong `UserAdminService.SetLockedAsync(...)`, **cập nhật hoặc xóa cache của `userId` ngay lập tức** sau khi Admin khóa/mở khóa tài khoản.
  - Đảm bảo vẫn giữ đúng nghiệp vụ hiện tại: khóa tài khoản có hiệu lực **ngay lập tức** kể cả phiên đang mở, nhưng giảm được 1 round-trip DB cho gần như toàn bộ request bình thường.

### 2.2. Thêm cache cho CORS Preflight (`OPTIONS`)
- **Hiện trạng:** FE (`http://localhost:4000`) gọi cross-origin sang BE (`http://localhost:5119`) kèm `Content-Type: application/json`, `Accept-Language` và `withCredentials: true`. Trong `Program.cs` (`L38-L39`), `AddCors` chưa thiết lập `SetPreflightMaxAge`, khiến trình duyệt (Chrome mặc định chỉ cache 5 giây) liên tục gửi thêm request `OPTIONS` trước các request `POST`/`PUT`/`DELETE`.
- **Yêu cầu:**
  - Thêm `.SetPreflightMaxAge(TimeSpan.FromHours(1))` (hoặc ít nhất 10–30 phút) vào cấu hình CORS trong `Program.cs`.

### 2.3. Dùng `127.0.0.1` thay cho `localhost` trong chuỗi kết nối DB mặc định
- **Hiện trạng:** `appsettings.json` (`L14`) đang dùng `Host=localhost;Port=5432;...`. Trên Windows, `localhost` có thể phân giải sang IPv6 (`::1`) trước rồi mới fallback sang IPv4 (`127.0.0.1`), gây trễ 1–2 giây khi mở kết nối mới.
- **Yêu cầu:**
  - Đổi chuỗi kết nối mẫu trong `appsettings.json` và hướng dẫn trong `README.md` sang `Host=127.0.0.1;Port=5432;...`.

---

## 3. Phân công thực hiện & Tiêu chí kiểm tra

| Thành viên | Phần việc | Ưu tiên |
| :-- | :-- | :-- |
| **A** | **BE:** Thêm `SetPreflightMaxAge` trong `Program.cs`; cache `IsLocked` + invalidate trong `IdentityModule.cs` / `UserAdminService.cs`; hỗ trợ cấu hình `Auth:BcryptWorkFactor`; đổi `Host=127.0.0.1` trong `appsettings.json`. | Cao |
| **A** | **FE:** Bỏ gọi thừa `GET /user/profile` ngay sau login/register (`use-session-init.ts`); rà soát `TURBO=0` và `optimizePackageImports` (`package.json`, `next.config.ts`). | Cao |

### Tiêu chí nghiệm thu (Acceptance Criteria)
- Mở DevTools → tab **Network**:
  - Không còn request `OPTIONS` lặp lại liên tục sau mỗi 5 giây khi thao tác đăng nhập, đăng ký, lưu.
  - Sau khi đăng nhập/đăng ký thành công, không phát sinh request `GET /user/profile` dư thừa ngay lập tức.
- Khóa tài khoản từ màn hình Admin vẫn chặn phiên đang đăng nhập **ngay lập tức** (trả `401` mã `MSE00087`).
- Toàn bộ `dotnet test` (gồm các test Identity, Lock/Unlock, Architecture) và `npm run lint` / `npm run e2e` đều pass.
