-- Xóa dữ liệu do E2E tạo (user email đuôi @e2e.test và sản phẩm của họ). Chỉ chạy trên DB phát triển local.
delete from stock_items where product_id in (
  select p.id from products p join users u on u.id = p.seller_id where u.email like '%@e2e.test');
delete from products where seller_id in (select id from users where email like '%@e2e.test');
delete from users where email like '%@e2e.test';
