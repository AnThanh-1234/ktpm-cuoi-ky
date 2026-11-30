// Catalog: trang chủ (tìm kiếm, danh mục, phân trang), chi tiết sản phẩm, và Seller quản lý sản phẩm của mình.
// Cần DB có danh mục (Development tự nạp dữ liệu mẫu khi DB chưa có danh mục).
import {
  FE, PASSWORD, button, createSuite, launch, loginViaUi, newSession,
  registerViaApi, requireServers, textOf, uniqueTag,
} from './lib.mjs'

await requireServers()
const { ok, finish } = createSuite('Catalog (sản phẩm, seller)')
const tag = uniqueTag()
const sellerEmail = `seller.${tag}@e2e.test`
const customerEmail = `cust.${tag}@e2e.test`
await registerViaApi({ name: `Ban ${tag}`, email: sellerEmail, role: 'Seller' })
await registerViaApi({ name: `Khach ${tag}`, email: customerEmail })

const browser = await launch()
const allErrors = []
const combos = (page) => page.locator('.MuiSelect-select, [role="combobox"]')
const productA = `Ao khoac ${tag} A`
const productB = `Ao khoac ${tag} B`

// ===== Khách chưa đăng nhập xem trang chủ
{
  const s = await newSession(browser)
  await s.page.goto(FE + '/', { waitUntil: 'networkidle' })
  await s.page.waitForTimeout(1200)
  const t = await textOf(s.page)
  ok('Trang chủ: hiện thẻ sản phẩm', (await s.page.locator('[data-testid="product-card"]').count()) > 0, t.slice(0, 200))
  ok('Trang chủ: hiện tổng số "N sản phẩm"', /\d+ sản phẩm/.test(t), t.slice(0, 200))
  ok('Khách chưa đăng nhập không gọi API nào cần quyền (không bị đẩy sang /login)', !s.page.url().includes('/login'), s.page.url())
  allErrors.push(...s.errors)
  await s.ctx.close()
}

// ===== Seller
const seller = await newSession(browser)
const { page, ctx, calls, errors } = seller
await loginViaUi(page, sellerEmail)
let t = await textOf(page)
ok('Seller: header có "Sản phẩm của tôi"', t.includes('Sản phẩm của tôi'), t.slice(0, 200))
await page.getByRole('button', { name: 'Sản phẩm của tôi', exact: true }).click()
await page.waitForURL('**/seller/products', { timeout: 8000 }).catch(() => {})
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Mở trang "Sản phẩm của tôi", chưa có sản phẩm', page.url().includes('/seller/products') && t.includes('0 sản phẩm'), t.slice(0, 200))

// Form: lỗi phía client
await page.getByRole('button', { name: 'Thêm sản phẩm', exact: true }).click()
await page.waitForTimeout(500)
await page.getByRole('button', { name: 'Lưu', exact: true }).click()
await page.waitForTimeout(500)
t = await textOf(page)
ok('Gửi form trống -> báo bắt buộc tên, mô tả, giá, danh mục', t.includes('Tên sản phẩm') && t.includes('Mô tả') && t.includes('Giá (VND)') && t.includes('Danh mục'), t.slice(0, 400))
ok('Form trống: không gọi API tạo', !calls.some((c) => c.startsWith('POST /seller/products')), calls.join(' | '))

// Lỗi 422 từ BE được đổ về đúng ô (giá vượt giới hạn)
await page.locator('input[name="name"]').fill(productA)
await page.locator('textarea[name="description"]').fill('Mô tả chi tiết sản phẩm A')
await page.locator('input[name="price"]').fill('2000000000')
await combos(page).last().click()
await page.getByRole('option').first().click()
await page.getByRole('button', { name: 'Lưu', exact: true }).click()
await page.waitForTimeout(1200)
ok('BE trả 422 cho giá quá lớn', calls.some((c) => c.startsWith('POST /seller/products') && c.endsWith('422')), calls.join(' | '))
ok('Dialog vẫn mở, lỗi hiện ở ô giá', (await page.getByRole('dialog').count()) === 1, (await textOf(page)).slice(0, 300))

// Tạo thành công
await page.locator('input[name="price"]').fill('50000')
await page.locator('input[name="stock"]').fill('3')
await page.getByRole('button', { name: 'Lưu', exact: true }).click()
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Tạo sản phẩm A: thông báo thành công + hiện trong bảng', t.includes('Đã tạo mới') && t.includes(productA), t.slice(0, 300))
ok('Dòng A hiện giá 50.000 ₫ và tồn kho 3', t.includes('50.000') && (await page.locator('tr', { hasText: productA }).innerText()).includes('3'), t.slice(0, 300))

await page.getByRole('button', { name: 'Thêm sản phẩm', exact: true }).click()
await page.waitForTimeout(500)
await page.locator('input[name="name"]').fill(productB)
await page.locator('textarea[name="description"]').fill('Mô tả chi tiết sản phẩm B')
await page.locator('input[name="price"]').fill('70000')
await page.locator('input[name="stock"]').fill('0')
await combos(page).last().click()
await page.getByRole('option').first().click()
await page.getByRole('button', { name: 'Lưu', exact: true }).click()
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Tạo sản phẩm B', t.includes(productB) && t.includes('2 sản phẩm'), t.slice(0, 300))

// Sửa (bấm vào hàng sản phẩm)
await page.locator('tr', { hasText: productA }).getByText(productA).click()
await page.waitForTimeout(500)
ok('Form sửa nạp sẵn dữ liệu', (await page.locator('input[name="name"]').inputValue()) === productA && (await page.locator('input[name="stock"]').inputValue()) === '3')
await page.locator('input[name="price"]').fill('60000')
await page.locator('input[name="stock"]').fill('9')
await page.getByRole('button', { name: 'Lưu', exact: true }).click()
await page.waitForTimeout(1500)
const rowA = await page.locator('tr', { hasText: productA }).innerText()
ok('Sửa: giá 60.000 ₫, tồn kho 9', rowA.includes('60.000') && rowA.includes('9'), rowA)
ok('Sửa tồn kho gọi PUT /products/{id}/stock', calls.some((c) => /^PUT \/products\/.+\/stock 200$/.test(c)), calls.join(' | '))

// Tìm trong danh sách của seller + URL
await page.locator('input[name="keyword"]').fill(`${tag} B`)
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Tìm trong danh sách seller: chỉ còn B', t.includes(productB) && !t.includes(productA) && t.includes('1 sản phẩm'), t.slice(0, 300))
ok('URL phản ánh bộ lọc keyword', new URL(page.url()).searchParams.get('keyword') === `${tag} B`, page.url())
await page.locator('input[name="keyword"]').fill('')
await page.waitForTimeout(1200)

// ===== Khách xem sản phẩm của seller vừa tạo
{
  const s = await newSession(browser)
  await s.page.goto(`${FE}/?keyword=${encodeURIComponent('Ao khoac ' + tag)}`, { waitUntil: 'networkidle' })
  await s.page.waitForTimeout(1500)
  const cards = s.page.locator('[data-testid="product-card"]')
  let tt = await textOf(s.page)
  ok('Trang chủ tìm theo từ khóa -> 2 thẻ', (await cards.count()) === 2 && tt.includes('2 sản phẩm'), tt.slice(0, 300))
  ok('Ô tìm kiếm nạp từ URL', (await s.page.locator('input[name="keyword"]').inputValue()) === `Ao khoac ${tag}`)
  ok('Thẻ hết hàng hiện "Hết hàng" (B), còn hàng hiện "Còn hàng: 9" (A)', tt.includes('Hết hàng') && tt.includes('Còn hàng: 9'), tt.slice(0, 400))

  await s.page.reload({ waitUntil: 'networkidle' })
  await s.page.waitForTimeout(1200)
  ok('Tải lại: vẫn giữ bộ lọc', (await cards.count()) === 2)

  await cards.filter({ hasText: productA }).click()
  await s.page.waitForURL('**/products/**', { timeout: 8000 }).catch(() => {})
  await s.page.waitForTimeout(1200)
  tt = await textOf(s.page)
  ok('Bấm thẻ -> trang chi tiết (tên, giá, tồn kho)', s.page.url().includes('/products/') && tt.includes(productA) && tt.includes('60.000') && tt.includes('Còn hàng: 9'), tt.slice(0, 300))
  await s.page.getByText('Quay lại danh sách').click()
  await s.page.waitForTimeout(1200)
  ok('Quay lại trang chủ', new URL(s.page.url()).pathname === '/')

  // Lọc theo danh mục
  await s.page.goto(FE + '/', { waitUntil: 'networkidle' })
  await s.page.waitForTimeout(1200)
  await combos(s.page).last().click()
  const opts = s.page.getByRole('option')
  const optionCount = await opts.count()
  ok('Select danh mục có "Tất cả" và các danh mục (kèm số sản phẩm)', optionCount >= 2 && /\(\d+\)/.test(await opts.nth(1).innerText()), `${optionCount}`)
  await opts.nth(1).click()
  await s.page.waitForTimeout(1500)
  ok('Chọn danh mục -> URL có categoryId, về trang 1', !!new URL(s.page.url()).searchParams.get('categoryId'), s.page.url())
  ok('FE gửi categoryId lên BE', s.calls.some((c) => c.startsWith('GET /products?') && c.includes('categoryId=')), s.calls.join(' | '))

  // Sản phẩm không tồn tại
  await s.page.goto(`${FE}/products/00000000-0000-0000-0000-000000000000`, { waitUntil: 'networkidle' })
  await s.page.waitForTimeout(1200)
  tt = await textOf(s.page)
  ok('Sản phẩm không tồn tại -> thông báo, không vỡ trang', tt.includes('Không tìm thấy sản phẩm'), tt.slice(0, 200))
  allErrors.push(...s.errors)
  await s.ctx.close()
}

// ===== Customer không vào được trang seller
{
  const s = await newSession(browser)
  await loginViaUi(s.page, customerEmail)
  const tt = await textOf(s.page)
  ok('Customer: header KHÔNG có "Sản phẩm của tôi"', !tt.includes('Sản phẩm của tôi'), tt.slice(0, 200))
  await s.page.goto(FE + '/seller/products', { waitUntil: 'networkidle' })
  await s.page.waitForTimeout(1200)
  ok('Customer vào /seller/products -> 403', s.page.url().includes('/403'), s.page.url())
  ok('Customer: FE không gọi GET /seller/products', !s.calls.some((c) => c.startsWith('GET /seller/products')), s.calls.join(' | '))
  allErrors.push(...s.errors)
  await s.ctx.close()
}

// ===== Seller xóa sản phẩm (có xác nhận)
await page.goto(FE + '/seller/products', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await page.locator('tr', { hasText: productB }).getByRole('button', { name: 'Xóa', exact: true }).click()
await page.waitForTimeout(500)
t = await textOf(page)
ok('Bấm Xóa -> hộp thoại xác nhận nêu tên sản phẩm (không mở form sửa)', t.includes(`Xóa "${productB}"`) && (await page.locator('input[name="name"]').count()) === 0, t.slice(0, 300))
let mark = calls.length
await button(page, 'Hủy').click()
await page.waitForTimeout(500)
ok('Hủy -> không gọi API xóa', !calls.slice(mark).some((c) => c.startsWith('DELETE')), calls.slice(mark).join(' | '))
await page.locator('tr', { hasText: productB }).getByRole('button', { name: 'Xóa', exact: true }).click()
mark = calls.length
await button(page, 'Xóa').click()
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Xác nhận xóa -> DELETE 200, dòng biến mất', calls.slice(mark).some((c) => c.startsWith('DELETE /seller/products/') && c.endsWith('200')) && !t.includes(productB), calls.slice(mark).join(' | '))

allErrors.push(...errors)
ok('Không có lỗi JS chưa bắt', allErrors.length === 0, allErrors.join('\n'))
await ctx.close()
await finish(browser)
