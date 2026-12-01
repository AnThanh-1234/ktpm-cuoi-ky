// Trang /admin/users: phân quyền, tìm kiếm, lọc, phân trang, khóa/mở khóa, đổi ngôn ngữ khi đã đăng nhập.
import {
  ADMIN, BE, FE, PASSWORD, button, createSuite, launch, loginViaUi, newSession, post,
  registerViaApi, requireServers, textOf, uniqueTag,
} from './lib.mjs'

await requireServers()
const { ok, finish } = createSuite('Quản lý người dùng (Admin)')
const tag = uniqueTag()
const emailOf = (k) => `${k}.${tag}@e2e.test`

// Dữ liệu: 12 khách + 1 người bán (12 > 10 để có trang 2)
for (let i = 1; i <= 12; i++)
  await registerViaApi({ name: `Khach ${tag} ${String(i).padStart(2, '0')}`, email: emailOf(`k${i}`) })
await registerViaApi({ name: `Ban ${tag}`, email: emailOf('seller'), role: 'Seller' })

const browser = await launch()
const allErrors = []
const roleSelect = (page) => page.locator('.MuiSelect-select, [role="combobox"]').last() // ô vai trò (ô đầu là ngôn ngữ ở header)
const langSelect = (page) => page.locator('.MuiSelect-select, [role="combobox"]').first()

// ===== Khách chưa đăng nhập
{
  const s = await newSession(browser)
  await s.page.goto(FE + '/admin/users', { waitUntil: 'networkidle' })
  ok('Khách vào /admin/users -> chuyển tới /login kèm redirect', s.page.url().includes('/login') && s.page.url().includes('redirect'), s.page.url())
  allErrors.push(...s.errors)
  await s.ctx.close()
}

// ===== Customer
{
  const s = await newSession(browser)
  await loginViaUi(s.page, emailOf('k1'))
  await s.page.locator('[data-testid="header-avatar-btn"]').hover()
  await s.page.waitForTimeout(300)
  let t = await textOf(s.page)
  ok('Customer: header KHÔNG có liên kết "Người dùng"', t.includes('Đăng xuất') && !t.includes('Người dùng'), t.slice(0, 240))
  await s.page.goto(FE + '/admin/users', { waitUntil: 'networkidle' })
  await s.page.waitForTimeout(1200)
  t = await textOf(s.page)
  ok('Customer vào thẳng /admin/users -> trang 403', s.page.url().includes('/403') && t.includes('Truy cập bị từ chối'), s.page.url())
  ok('Customer: FE không gọi GET /admin/users', !s.calls.some((c) => c.startsWith('GET /admin/users')), s.calls.join(' | '))
  allErrors.push(...s.errors)
  await s.ctx.close()
}

// ===== Admin
const { ctx, page, calls, errors } = await newSession(browser)
await loginViaUi(page, ADMIN.email, ADMIN.password)
let t = await textOf(page)
ok('Admin: header có liên kết "Người dùng"', t.includes('Người dùng'), t.slice(0, 200))
await page.getByRole('button', { name: 'Người dùng', exact: true }).click()
await page.waitForURL('**/admin/users', { timeout: 8000 }).catch(() => {})
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Admin: mở trang Quản lý người dùng', page.url().includes('/admin/users') && t.toLowerCase().includes('quản lý người dùng'), page.url())
ok('Bảng có đủ cột', ['Tên', 'Email', 'Vai trò', 'Trạng thái', 'Ngày tạo', 'Thao tác'].every((c) => t.includes(c)), t.slice(0, 300))
ok('Hiện tổng số người dùng', /\d+ người dùng/.test(t), t.slice(0, 300))
ok('Dòng Admin không có nút Khóa', (await page.locator('tr', { hasText: ADMIN.email }).getByRole('button').count()) === 0)

// Tìm kiếm + phân trang
const search = page.locator('input[name="keyword"]')
await search.fill(`Khach ${tag}`)
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Tìm theo tên -> tổng "12 người dùng"', t.includes('12 người dùng'), t.slice(0, 300))
await page.getByRole('button', { name: /page 2|trang 2|^2$/ }).first().click().catch(() => {})
await page.waitForTimeout(1200)
t = await textOf(page)
ok('Trang 2 hiển thị 2 người dùng còn lại', t.includes(`Khach ${tag} 02`) && t.includes(`Khach ${tag} 01`), t.slice(0, 400))
ok('FE gửi đúng tham số page=2', calls.some((c) => c.startsWith('GET /admin/users?') && c.includes('page=2')), calls.filter((c) => c.includes('/admin/users')).join(' | '))

// Đồng bộ URL (form Paginate dùng chung): bộ lọc + trang nằm trên URL
const q = new URL(page.url()).searchParams
ok('URL phản ánh trạng thái: page=2 & keyword', q.get('page') === '2' && q.get('keyword') === `Khach ${tag}`, page.url())
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Tải lại: vẫn ở trang 2 với đúng bộ lọc', t.includes('11-12') && (await search.inputValue()) === `Khach ${tag}`, t.slice(0, 200))
await page.goto(`${FE}/admin/users?keyword=${tag}&role=Seller`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Mở link có sẵn bộ lọc -> ô tìm kiếm + kết quả đúng (1 người bán)', (await search.inputValue()) === tag && t.includes('1 người dùng') && t.includes(emailOf('seller')), t.slice(0, 200))
await page.goto(`${FE}/admin/users?page=abc`, { waitUntil: 'networkidle' })
ok('page không hợp lệ -> proxy đưa về page=1', new URL(page.url()).searchParams.get('page') === '1', page.url())

// Chế độ Lưới (GridView dùng chung): cùng dữ liệu, cùng phân trang
await page.goto(`${FE}/admin/users?keyword=${encodeURIComponent('Khach ' + tag)}`, { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await page.getByRole('button', { name: 'Lưới', exact: true }).click()
await page.waitForTimeout(500)
const cards = page.locator('[data-testid="user-card"]')
t = await textOf(page)
ok('Lưới: trang 1 hiện 10 thẻ + dòng tổng "1-10 ... 12"', (await cards.count()) === 10 && t.includes('1-10') && t.includes('Tổng 12'), `${await cards.count()} ${t.slice(0, 160)}`)
ok('Lưới: bảng không còn hiển thị', (await page.locator('table').count()) === 0)
await page.getByRole('button', { name: /page 2|trang 2|^2$/ }).first().click()
await page.waitForTimeout(1200)
ok('Lưới: sang trang 2 còn 2 thẻ', (await cards.count()) === 2, String(await cards.count()))
await page.locator('input[name="keyword"]').fill(emailOf('k5'))
await page.waitForTimeout(1500)
ok('Lưới: tìm theo email -> 1 thẻ, quay về trang 1', (await cards.count()) === 1 && new URL(page.url()).searchParams.get('page') === '1', page.url())
await cards.first().getByRole('button', { name: 'Khóa', exact: true }).click()
await button(page, 'Khóa').click()
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Lưới: khóa ngay trên thẻ -> "Đã khóa" + nút "Mở khóa"', t.includes('Đã khóa') && (await cards.first().getByRole('button', { name: 'Mở khóa' }).count()) === 1, t.slice(0, 200))
await cards.first().getByRole('button', { name: 'Mở khóa', exact: true }).click()
await button(page, 'Mở khóa').click()
await page.waitForTimeout(1200)
await page.getByRole('button', { name: 'Bảng', exact: true }).click()
await page.waitForTimeout(500)
ok('Chuyển lại Bảng: hiện bảng', (await page.locator('table').count()) === 1)

// Lọc theo vai trò
await search.fill(tag)
await page.waitForTimeout(1200)
await roleSelect(page).click()
await page.getByRole('option', { name: 'Người bán' }).click()
await page.waitForTimeout(1200)
t = await textOf(page)
ok('Lọc vai trò Người bán -> chỉ còn 1 (seller)', t.includes('1 người dùng') && t.includes(emailOf('seller')), t.slice(0, 300))

// Khóa / mở khóa
await roleSelect(page).click()
await page.getByRole('option', { name: 'Tất cả vai trò' }).click()
await search.fill(emailOf('k3'))
await page.waitForTimeout(1500)
const row = page.locator('tr', { hasText: emailOf('k3') })
await row.getByRole('button', { name: 'Khóa', exact: true }).click()
await page.waitForTimeout(500)
t = await textOf(page)
ok('Bấm Khóa -> hộp thoại xác nhận nêu tên người dùng', t.includes(`Khach ${tag} 03`) && t.includes('đăng xuất ngay'), t.slice(0, 300))
let mark = calls.length
await button(page, 'Hủy').click()
await page.waitForTimeout(500)
ok('Hủy -> không gọi API khóa', !calls.slice(mark).some((c) => c.includes('/lock')), calls.slice(mark).join(' | '))

await row.getByRole('button', { name: 'Khóa', exact: true }).click()
mark = calls.length
await button(page, 'Khóa').click()
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Xác nhận khóa -> POST lock 200', calls.slice(mark).some((c) => c.endsWith('/lock 200')), calls.slice(mark).join(' | '))
ok('Trạng thái "Đã khóa" + nút "Mở khóa"', t.includes('Đã khóa') && (await row.getByRole('button', { name: 'Mở khóa' }).count()) === 1, t.slice(0, 300))
ok('Thông báo thành công từ BE ("Đã cập nhật.")', t.includes('Đã cập nhật'), t.slice(0, 300))

const locked = await post('/auth/login', { email: emailOf('k3'), password: PASSWORD })
const lockedBody = await locked.json()
ok('Người bị khóa đăng nhập -> 401 MSE00087', locked.status === 401 && lockedBody.message?.user?.code === 'MSE00087', JSON.stringify(lockedBody))

await row.getByRole('button', { name: 'Mở khóa', exact: true }).click()
await button(page, 'Mở khóa').click()
await page.waitForTimeout(1500)
t = await textOf(page)
ok('Mở khóa -> trạng thái "Hoạt động"', t.includes('Hoạt động') && !t.includes('Đã khóa'), t.slice(0, 300))
ok('Sau mở khóa đăng nhập lại được', (await post('/auth/login', { email: emailOf('k3'), password: PASSWORD })).status === 200)

// Đổi ngôn ngữ khi đã đăng nhập: lưu vào hồ sơ rồi đổi locale
await page.goto(FE + '/admin/users', { waitUntil: 'networkidle' })
await page.waitForTimeout(1000)
await langSelect(page).click()
await page.getByRole('option', { name: 'English' }).click()
await page.waitForTimeout(2000)
t = await textOf(page)
ok('Đổi sang English: URL /en/admin/users', page.url().includes('/en/admin/users'), page.url())
ok('Giao diện tiếng Anh: tiêu đề, cột, trạng thái', t.toLowerCase().includes('user management') && t.includes('Created') && t.includes('Active'), t.slice(0, 300))
ok('FE gọi PUT /user/language -> 200', calls.includes('PUT /user/language 200'), calls.filter((x) => x.includes('language')).join(' | '))
const saved = await page.evaluate(async (be) => (await (await fetch(be + '/user/profile', { credentials: 'include' })).json()).data.language, BE)
ok('Ngôn ngữ đã lưu trong hồ sơ = en', saved === 'en', saved)
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
ok('Tải lại vẫn ở /en (proxy theo hồ sơ)', page.url().includes('/en/admin/users'), page.url())

await langSelect(page).click()
await page.getByRole('option', { name: 'Tiếng Việt' }).click()
await page.waitForTimeout(2000)
t = await textOf(page)
ok('Đổi lại Tiếng Việt', !page.url().includes('/en/') && t.toLowerCase().includes('quản lý người dùng'), page.url())

allErrors.push(...errors)
ok('Không có lỗi JS chưa bắt', allErrors.length === 0, allErrors.join('\n'))
await ctx.close()
await finish(browser)
