# E2E (trình duyệt thật)

Playwright điều khiển trình duyệt thật đi qua FE → BE → PostgreSQL, để bắt lỗi mà test đơn vị không thấy
(hydration, cookie httpOnly, redirect của proxy, dialog lỗi, đổi ngôn ngữ...).
Dùng `playwright-core` và **trình duyệt cài sẵn trên máy** (mặc định Microsoft Edge), không tải thêm trình duyệt.

## Chạy

Bật BE và FE (bản build, nhanh và đúng như production):

```powershell
# terminal 1 - backend (Development: tự migrate + seed Admin admin@shop.local)
cd backend
dotnet run --project src/Ecommerce.Api --urls http://localhost:5119

# terminal 2 - frontend
cd frontend
npm run build
npx next start -p 4000
```

```powershell
cd frontend
npm run e2e           # auth + admin-users + catalog (~1,5 phút)
npm run e2e:refresh   # tự refresh token (~80 giây), BE phải chạy với JWT sống 1 phút
```

`e2e:refresh` cần BE khởi động bằng `$env:Jwt__AccessMinutes = "1"` (đặt trước `dotnet run`).

## Kịch bản

| File | Kiểm tra |
| :-- | :-- |
| `auth.mjs` | đăng ký (lỗi client + lỗi 422 từ server đổ về đúng ô), cookie httpOnly, reload giữ phiên, đăng xuất, đăng nhập sai/đúng, tài khoản bị khóa, tiếng Anh, trang 404, không lỗi JS/hydration |
| `admin-users.mjs` | phân quyền (khách → /login, Customer → 403), tìm kiếm, lọc vai trò, phân trang, khóa/mở khóa có xác nhận, đổi ngôn ngữ khi đã đăng nhập |
| `catalog.mjs` | trang chủ (tìm kiếm, lọc danh mục, thẻ hết/còn hàng), chi tiết sản phẩm, Seller tạo/sửa/xóa (lỗi 422 đổ về ô, hộp thoại xác nhận), Customer bị chặn ở trang seller |
| `token-refresh.mjs` | JWT hết hạn → BE trả MSE00037 → FE tự refresh và gọi lại, người dùng không bị đá về đăng nhập |

## Cấu hình (biến môi trường, đều có mặc định)

| Biến | Mặc định |
| :-- | :-- |
| `E2E_FE_URL` | `http://localhost:4000` |
| `E2E_BE_URL` | `http://localhost:5119` |
| `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` | `admin@shop.local` / `Admin@123456` (tài khoản seed ở Development) |
| `E2E_BROWSER` | `msedge` (hoặc `chrome`, `chromium`) |
| `E2E_HEADED` | đặt bất kỳ giá trị nào để mở cửa sổ trình duyệt xem trực tiếp |

## Dữ liệu thử

Mỗi lần chạy tạo user có email đuôi `@e2e.test` (tên có mã ngẫu nhiên nên chạy lại không đụng nhau).
Dọn khi cần:

```powershell
psql -U postgres -d ecommerce -f e2e/cleanup.sql
```

**Chỉ chạy trên DB phát triển local**, không chạy với DB dùng chung.
