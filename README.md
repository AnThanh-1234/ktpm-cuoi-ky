# Ecommerce (KTPM cuối kỳ)

Hai source độc lập, giao tiếp qua HTTP (OpenAPI/JSON):

| Thư mục | Công nghệ | Cổng dev |
| :-- | :-- | :-- |
| [backend/](backend) | ASP.NET Core (.NET 10), EF Core + PostgreSQL | 5119 |
| [frontend/](frontend) | Next.js 16 (App Router) + MUI + Redux + next-intl | 4000 |

Kế hoạch và phân công: `Kế hoạch triển khai C# (.NET) cấu trúc, phân công, task.md`.

## Chạy backend

```powershell
cd backend
# Đặt mật khẩu PostgreSQL của máy bạn (không commit vào appsettings.json)
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Port=5432;Database=ecommerce;Username=postgres;Password=<mật khẩu>" --project src/Ecommerce.Api

dotnet run --project src/Ecommerce.Api      # http://localhost:5119/health
dotnet test                                  # chạy trên DB trong bộ nhớ, không cần PostgreSQL
```

Lần đầu: tạo database `ecommerce` trong PostgreSQL. Ở môi trường Development, API tự áp migration và
tạo tài khoản Admin mẫu khi khởi động (`Seed:Admin` trong `appsettings.Development.json`):
`admin@shop.local` / `Admin@123456`. Production phải đặt `Jwt__Key` (≥ 32 ký tự) bằng biến môi trường và không dùng tài khoản mẫu.

Migration mới: `dotnet ef migrations add <Tên> --project src/Ecommerce.Api --output-dir Migrations`
(công cụ `dotnet-ef` đã khai báo trong `dotnet-tools.json`, chạy `dotnet tool restore` một lần).

### Identity (người dùng, đăng nhập, vai trò)

| Endpoint | Quyền | Ghi chú |
| :-- | :-- | :-- |
| `POST /auth/register` | công khai | `name, email, password, confirmPassword, role?` (Customer mặc định, hoặc Seller; không tự chọn Admin) |
| `POST /auth/login` | công khai | sai email/mật khẩu → 422 `emailPassword`; tài khoản khóa → 401 `user`/MSE00087 |
| `GET /auth/refresh-token` | cookie refresh | xoay vòng refresh token; token cũ dùng lại bị từ chối |
| `POST /auth/logout` | công khai | thu hồi refresh token, xóa cookie |
| `GET /user/profile` | đã đăng nhập | |
| `PUT /user/language` | đã đăng nhập | body `{ "language": "vi" }` hoặc `"en"`; lưu vào hồ sơ, FE dùng để chuyển locale (proxy luôn theo ngôn ngữ trong hồ sơ) |
| `GET /admin/users?page&take&keyword&role` | Admin | danh sách phân trang, trả `{ data, page, take, totalItem, totalPage, hasPreviousPage, hasNextPage }` (khớp `IPaginate` của FE) |
| `POST /admin/users/{id}/lock` · `/unlock` | Admin | khóa là hiệu lực ngay (kể cả phiên đang mở); không tự khóa mình/Admin khác |

Token nằm trong cookie httpOnly `APP_TOKEN` (15 phút) và `APP_TOKEN_REFRESH` (7 ngày); header `Authorization: Bearer` cũng dùng được (Postman).
Giao diện Admin (FE): `/admin/users` gồm tìm theo tên/email, lọc vai trò, phân trang, khóa/mở khóa có hộp thoại xác nhận.
Route là private; vai trò kiểm bằng `useRequireRole` (chỉ chặn render, BE mới là nơi kiểm quyền thật) và header chỉ hiện liên kết cho Admin.

Module khác lấy người dùng hiện tại qua `ICurrentUser` (`Modules/Identity/Contracts`) để lọc theo `CustomerId`/`SellerId`.

OpenAPI: `http://localhost:5119/openapi/v1.json` (môi trường Development).

### Catalog + Inventory (sản phẩm, danh mục, tồn kho)

| Endpoint | Quyền | Ghi chú |
| :-- | :-- | :-- |
| `GET /products?keyword&categoryId&page&take` | công khai | chỉ sản phẩm đang hiển thị; `categoryId` gồm cả danh mục con (Composite) |
| `GET /products/{id}` | công khai | kèm `stock`; sản phẩm ẩn → 404 |
| `GET /categories` | công khai | cây danh mục, `productCount` tính cả nhánh con |
| `GET/POST /seller/products`, `GET/PUT/DELETE /seller/products/{id}` | Seller | chỉ sản phẩm của chính mình (người khác → 404); `stock` ban đầu khi tạo |
| `PUT /products/{id}/stock` | Seller (của mình) / Admin | đặt tồn kho tuyệt đối |
| `GET /admin/products`, `POST /admin/products/{id}/hide\|unhide`, `DELETE /admin/products/{id}` | Admin | ẩn/xóa sản phẩm vi phạm |
| `POST /admin/categories`, `DELETE /admin/categories/{id}` | Admin | không xóa được khi còn danh mục con/sản phẩm (409) |

Module khác dùng `ICatalogService` (đọc sản phẩm, có cờ `IsHidden`), `IInventoryService` (`TryReserveAsync` trừ kho bằng một câu
`UPDATE ... WHERE quantity >= n`, nhiều dòng trong một transaction; `ReleaseAsync` hoàn kho) và `IStockReader`.
Tạo/xóa sản phẩm phát `ProductCreatedEvent`/`ProductDeletedEvent`; Inventory nghe để tạo/xóa dòng tồn kho.

Development tự nạp dữ liệu mẫu khi DB chưa có danh mục: người bán `seller@shop.local` / `Seller@123456`, 4 danh mục, 10 sản phẩm
có tồn kho (tắt bằng `Seed:SampleData=false`).

## Chạy frontend

```powershell
cd frontend
copy .env.development.example .env.development   # NEXT_PUBLIC_DOMAIN_API=http://localhost:5119
npm install
npm run dev        # http://localhost:4000 (tự sinh src/i18n/lang.ts từ en.json)
npm run lint
npm run e2e        # kiểm tra trên trình duyệt thật (cần BE + FE đang chạy), xem frontend/e2e/README.md
```

## Cơ sở dữ liệu

- Tên bảng, cột, khóa, chỉ mục tự đổi sang `snake_case` ở `AppDbContext` (`users.refresh_token_hash`, `ix_users_email`...).
  Module chỉ cần đặt tên C# bình thường; test `DatabaseNamingTests` bắt mọi tên sai quy ước của mọi module.
- Bảng lịch sử migration: `__ef_migrations_history`.
- Nếu bạn đã áp migration `InitIdentity` bản cũ (cột PascalCase), hãy xóa DB rồi áp lại:
  `dotnet ef database drop --force --project src/Ecommerce.Api` → `dotnet ef database update --project src/Ecommerce.Api`.

## Phân trang dùng chung (FE ⇄ BE)

Một hợp đồng duy nhất, theo `PageOptionsDto`/`PageDto` của SSR:
request `?page=1&take=20` (page ≥ 1, take 1–50, mặc định 20; sai → 422 theo trường) và response
`{ page, take, totalItem, totalPage, pageRows, hasPreviousPage, hasNextPage, data }`.

- **BE** (`Common/Paging`): `PageOptions` (DTO query, kế thừa nếu có bộ lọc), `PageDto<T>`, và
  `query.ToPageAsync(options, ct)` cho mọi truy vấn EF (truyền truy vấn đã lọc + đã `OrderBy`).
  Mẫu: `UserListQuery : PageOptions` và `UserAdminService.ListAsync`.
- **FE:**
  - `usePaginatedList` (`shared/hooks`): form dùng chung gồm bộ lọc + trang + đồng bộ URL (`?page=2&keyword=an`) + gọi API.
    Màn hình chỉ khai báo bộ lọc rồi gọi `setFilters` (về trang 1) / `setPage`.
  - `DataTable` và `GridView` (`components`): hiển thị cùng một `IPaginate<T>`, kèm dòng tổng và `Pagination` sẵn.
    `DataTable` cho dạng bảng, `GridView` cho dạng lưới thẻ (cột theo breakpoint, `renderItem`).
  - Mẫu dùng cả hai: `app/[locale]/(main)/admin/users` (nút chuyển Bảng ⇄ Lưới).

## Hợp đồng lỗi dùng chung (FE ⇄ BE)

Mọi response (thành công và lỗi) có dạng `{ statusCode, message, data }`.

| Tình huống | HTTP | `message` |
| :-- | :-- | :-- |
| Thành công | 200 | chuỗi đã dịch (`MSI…`), kèm `data` |
| Sai dữ liệu form | 422 | `{ field: { code, message, param } }`, vd `{ email: { code: "MSE00001", param: ["email"] } }` |
| Lỗi nghiệp vụ | 400 / 403 / 404 / 409 | `{ code, message, param }` |
| Token hết hạn | 401 | `{ token: { code: "MSE00037" } }` → FE tự refresh rồi gọi lại |
| Tài khoản bị khóa | 401 | `{ user: { code: "MSE00087" } }` → FE về trang đăng nhập |
| Lỗi hệ thống | 500 | `{ code: "MSE00053", message }` (không lộ chi tiết) |

- **BE:** ném `ApiException.FieldError(...)`, `.BadRequest(code, ...)`, `.NotFound("product")`... (xem `backend/src/Ecommerce.Api/Common/Errors`).
  DTO dùng DataAnnotations (`[Required]`, `[EmailAddress]`, `[StrongPassword]`...) sẽ tự thành 422 theo trường.
  Controller kế thừa `ApiControllerBase` và trả `Success()/Created()/Updated()/Deleted()`.
- **FE:** `shared/api-client.ts` xử lý lỗi chung (dialog, 403/404/500, refresh token);
  form dùng `handleUnprocessableErrors(error, fieldMap, dispatch)` trong `shared/error-handler.ts`
  để đổ lỗi 422 về từng ô nhập (mẫu: `app/[locale]/(main)/login`, `register`).
- **Mã thông điệp:** `backend/.../Common/Languages/lang.{vi,en}.json` và `frontend/src/i18n/languages/{vi,en}.json`
  dùng chung các khóa `message` và `items`. Thêm mã mới ở **cả hai** nơi (mã riêng của shop bắt đầu từ `MSE10xxx`);
  test `LanguageCatalogTests` đảm bảo vi/en ở BE khớp nhau và mọi `MessageCodes` đều có bản dịch.
- Ngôn ngữ: FE gửi `Accept-Language` (vi mặc định, en); BE dịch theo header đó.

## Khung cho module B–E

Mỗi module có sẵn `Contracts/` (interface, DTO, event theo kế hoạch mục 6) và `XxxModule.cs` với `AddXxxModule()`
đã gọi ở `Program.cs`. Chủ module chỉ cần điền phần `// TODO(x)` và thêm entity/migration/controller.

| Người | Module | Contracts đã có |
| :-- | :-- | :-- |
| B | `Catalog`, `Inventory` | Đã có: CRUD sản phẩm, danh mục (Composite), tìm kiếm, tồn kho nguyên tử, API Seller/Admin, dữ liệu mẫu; FE: trang chủ (tìm kiếm + lọc danh mục), chi tiết sản phẩm, `/seller/products`. Còn thiếu FE: nút "Thêm vào giỏ" (C), `admin/ProductAdminPage` (E). |
| C | `Cart`, `Promotion` | `ICartService`, `IPriceComponent`/`PriceDecorator`, `IPromotionService` |
| D | `Ordering`, `Payment` | Đã có checkout facade, state machine, COD/Momo mock providers, callbacks, phân quyền API và migration. Xem [hướng dẫn phần D](docs/part-d-ordering-payment.md). |
| E | `Shipping`, `Notification`, `Integration/` | `IShippingProvider`, `IShippingFeeStrategy`, `INotificationChannel`, `IIntegrationKit` |

Quy ước: controller kế thừa `ApiControllerBase`, lỗi ném `ApiException`, danh sách dùng `PageOptions` + `ToPageAsync`,
FE dùng `usePaginatedList` + `DataTable`/`GridView`; mã lỗi mới của module bắt đầu từ `MSE10xxx` (thêm ở cả BE và FE).
Contracts là chỗ cả nhóm phụ thuộc: sửa của người khác phải báo chủ module trong PR.

## Quy tắc ranh giới

- Backend: module chỉ được dùng `Contracts/` của module khác (test trong `backend/tests/Ecommerce.Tests/Architecture`).
- Frontend: mỗi trang theo mẫu `index.ts` + `page.tsx` + `_use-*.ts` (logic) + `_styles.ts` + `_interface.ts`;
  dùng chung qua `src/shared` và `src/components`. Import dùng alias `@/` (= `src/`).
