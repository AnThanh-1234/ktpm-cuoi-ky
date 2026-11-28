-- Xóa user do E2E tạo (email đuôi @e2e.test). Chỉ chạy trên DB phát triển local.
delete from users where email like '%@e2e.test';
