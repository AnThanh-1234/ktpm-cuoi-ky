# Module Review (Đánh giá sản phẩm) — phần A bổ sung

Module do A phụ trách thêm, độc lập với B, C, D, E; chỉ phụ thuộc `Contracts` của các module khác.

## Nghiệp vụ
- Khách xem điểm trung bình, phân bố 1–5 sao và danh sách đánh giá (công khai, mới nhất trước, phân trang, tên người đánh giá bị che: `N***n`).
- Chỉ **khách đã mua** mới được đánh giá, mỗi khách **một** đánh giá cho mỗi sản phẩm; được sửa hoặc xóa đánh giá của mình.
- Cấu hình `Review:RequireDelivered` (mặc định `true`: chỉ đơn đã giao; Development đặt `false` để demo, tính đơn từ Paid trở đi).
- Admin gỡ đánh giá vi phạm. Khi sản phẩm bị xóa, đánh giá của nó tự bị dọn.

## API
| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | `/products/{id}/reviews?page&take` | công khai |
| GET | `/products/{id}/reviews/summary` | công khai |
| GET | `/products/{id}/reviews/mine` | Customer (`canReview`, đánh giá của mình) |
| POST | `/products/{id}/reviews` | Customer đã mua (403 `MSE10006` nếu chưa; 409 nếu đã đánh giá; 422 nếu sao ngoài 1–5) |
| PUT / DELETE | `/products/{id}/reviews/mine` | Customer |
| DELETE | `/admin/reviews/{id}` | Admin |

## Thiết kế (khớp quy tắc kiến trúc)
- **Không đọc bảng của module khác.** Hỏi "đã mua chưa" qua `IPurchaseVerifier` (Ordering/Contracts, thêm mới, không đổi code của D); lấy tên qua `IUserNameReader` (Identity/Contracts); kiểm tra sản phẩm qua `ICatalogService`.
- **Observer:** `RemoveReviewsOnProductDeleted` lắng nghe `ProductDeletedEvent` (Catalog không biết Review tồn tại).
- Bảng `reviews` có chỉ mục unique (ProductId, CustomerId) để chặn trùng khi hai request song song; migration `AddReviews`.
- `ModuleBoundaryTests` đã thêm "Review" nên NetArchTest bảo vệ ranh giới module này.

## Kiểm chứng
- 11 test mới (8 API `ReviewTests`, 3 `PurchaseVerifierTests`); toàn bộ 214 test đạt.
- E2E `frontend/e2e/reviews.mjs` (10/10) trên PostgreSQL thật: chưa mua không có form, mua bằng MoMo giả lập rồi đánh giá 5 sao, sửa xuống 3 sao, khách chưa mua gọi API bị 403, admin gỡ đánh giá.
