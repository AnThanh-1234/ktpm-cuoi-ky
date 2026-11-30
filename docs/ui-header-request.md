# Yêu cầu chỉnh sửa Header cho vai trò Customer

**File liên quan:** `frontend/src/components/header/page.tsx`, `frontend/src/components/header/_use-header.ts`, `frontend/src/app/routes.ts`

## 1. Hiện trạng

Khi đăng nhập với vai trò `Customer`, thanh Header hiện đang hiển thị:
- Hai nút `Đơn hàng` (`/orders`) và `Đặt hàng` (`/checkout`) nằm trực tiếp trên Header (do D gắn tạm để test luồng checkout).
- Tên người dùng dạng chữ thường (`userInfo?.name`) và nút `Đăng xuất` đứng rời bên cạnh.
- Chưa có nút/icon **Giỏ hàng** và chưa có **Avatar dropdown**.

## 2. Yêu cầu điều chỉnh giao diện

Khi người dùng đăng nhập (đặc biệt là `Customer`), Header cần gọn và đúng luồng mua hàng hơn:

1. **Hiển thị nút / icon Giỏ hàng** (trỏ tới `/cart`, có thể kèm badge số lượng sản phẩm nếu có):
   - Người dùng bấm vào Giỏ hàng để xem danh sách sản phẩm, nhập voucher rồi mới đi tiếp sang Checkout.
   - Bỏ nút `Đặt hàng` (`/checkout`) nằm rời trên Header.
2. **Hiển thị Avatar người dùng thay cho tên + nút Đăng xuất rời:**
   - Bấm vào Avatar mở menu dropdown gồm:
     - **Profile / Hồ sơ cá nhân** *(lưu ý: theo mục 9 của kế hoạch bản 1 tuần, trang Profile ban đầu được cắt bỏ để nhập địa chỉ ở bước checkout; backend đã có `GET /user/profile` nên nhóm chốt lại có bổ sung trang `/profile` hay chỉ hiển thị thông tin cơ bản)*.
     - **Lịch sử giao dịch / Đơn hàng** (`/orders`) — thay cho nút `Đơn hàng` rời ngoài Header.
     - **Đăng xuất**.

## 3. Phân công thực hiện

| Thành viên | Phần việc |
| :-- | :-- |
| **A** | Cập nhật `Header` (`frontend/src/components/header/page.tsx`): chuyển tên + `Đăng xuất` thành **Avatar dropdown** (chứa `Đơn hàng`, `Đăng xuất`, và `Profile` nếu chốt làm thêm). |
| **C** | Khi hoàn thành `CartPage` (`/cart`), gắn nút/icon **Giỏ hàng** lên `Header` cho `Customer` và gỡ nút `Đặt hàng` rời khỏi `Header` (phối hợp với **D**). |
