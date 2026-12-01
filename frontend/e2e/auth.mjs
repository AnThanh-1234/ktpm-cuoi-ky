// Đăng ký / đăng nhập / đăng xuất / lỗi form (client + 422 server) / ngôn ngữ / trang 404.
import {
  BE, FE, PASSWORD, adminCookie, button, cookiesOf, createSuite, launch, loginViaUi, newSession,
  post, registerViaApi, requireServers, textOf, uniqueTag,
} from './lib.mjs'

await requireServers()
const { ok, finish } = createSuite('Đăng ký & đăng nhập')
const browser = await launch()
const { ctx, page, calls, errors } = await newSession(browser)
const fill = (name, v) => page.locator(`input[name="${name}"]`).fill(v)

const tag = uniqueTag()
const existing = `exists.${tag}@e2e.test`
const email = `new.${tag}@e2e.test`

// 1. Trang chủ (khách)
await page.goto(FE + '/', { waitUntil: 'networkidle' })
let t = await textOf(page)
ok('Trang chủ tiếng Việt + nút Đăng nhập/Đăng ký', t.includes('Tất cả danh mục') && t.includes('Đăng nhập') && t.includes('Đăng ký'), t.slice(0, 200))

// 2. Đăng ký: kiểm tra phía client
await page.goto(FE + '/register', { waitUntil: 'networkidle' })
await fill('name', 'Nguyễn An')
await fill('email', 'sai-email')
await page.locator('input[name="email"]').blur()
ok('Client: email sai định dạng', (await textOf(page)).includes('Vui lòng nhập đúng'))
await fill('password', 'yeu')
await page.locator('input[name="password"]').blur()
ok('Client: mật khẩu yếu (MSE00009)', (await textOf(page)).includes('ít nhất 8 ký tự'))
await fill('confirmPassword', 'khac')
await page.locator('input[name="confirmPassword"]').blur()
ok('Client: xác nhận không khớp (MSE00008)', (await textOf(page)).includes('không khớp'))

// 3. 422 từ server đổ về đúng ô (email đã tồn tại)
await registerViaApi({ name: 'Có Sẵn', email: existing })
await fill('email', existing)
await fill('password', PASSWORD)
await fill('confirmPassword', PASSWORD)
await button(page, 'Đăng ký').click()
await page.waitForTimeout(1200)
ok('Server 422: "email đã tồn tại." hiện ở form', (await textOf(page)).includes('đã tồn tại'))
ok('422 không bật dialog chung, vẫn ở /register', page.url().includes('/register'), page.url())

// 4. Đăng ký thành công
await fill('email', email)
await button(page, 'Đăng ký').click()
await page.waitForURL((u) => !u.pathname.includes('register'), { timeout: 8000 }).catch(() => {})
await page.waitForTimeout(800)
t = await textOf(page)
let ck = await cookiesOf(ctx)
ok('Đăng ký OK -> rời /register', !page.url().includes('/register'), page.url())
ok('Cookie APP_TOKEN + APP_TOKEN_REFRESH là httpOnly', ck.APP_TOKEN?.httpOnly && ck.APP_TOKEN_REFRESH?.httpOnly, Object.keys(ck).join())
await page.locator('[data-testid="header-avatar-btn"]').hover()
await page.waitForTimeout(300)
t = await textOf(page)
ok('Header hiện avatar tên + menu Đăng xuất khi hover', t.includes('Nguyễn An') && t.includes('Hồ sơ của tôi') && t.includes('Đăng xuất'), t.slice(0, 240))
ok('FE đặt cookie APP_IS_LOGGED', !!ck.APP_IS_LOGGED, Object.keys(ck).join())

// 5. /login khi đã đăng nhập
await page.goto(FE + '/login', { waitUntil: 'networkidle' })
ok('Đã đăng nhập: /login -> về trang chủ', !new URL(page.url()).pathname.includes('login'), page.url())

// 6. Tải lại trang giữ phiên
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.locator('[data-testid="header-avatar-btn"]').hover()
await page.waitForTimeout(300)
t = await textOf(page)
ok('Reload: vẫn thấy tên + menu Đăng xuất', t.includes('Nguyễn An') && t.includes('Đăng xuất'), t.slice(0, 200))
ok('Reload: gọi lại GET /user/profile', calls.some((x) => x.startsWith('GET /user/profile 200')), calls.join(' | '))

// 7. Đăng xuất (qua menu avatar)
await page.getByRole('menuitem', { name: 'Đăng xuất', exact: true }).click()
await page.waitForTimeout(1200)
t = await textOf(page)
ck = await cookiesOf(ctx)
ok('Đăng xuất: header về Đăng nhập/Đăng ký', t.includes('Đăng nhập') && !t.includes('Đăng xuất'), t.slice(0, 200))
ok('Đăng xuất: cookie phiên bị xóa', !ck.APP_TOKEN && !ck.APP_TOKEN_REFRESH, Object.keys(ck).join())

// 8. Đăng nhập sai / đúng
await page.goto(FE + '/login', { waitUntil: 'networkidle' })
await fill('email', email)
await fill('password', 'SaiMatKhau1!')
await button(page, 'Đăng nhập').click()
await page.waitForTimeout(1200)
ok('Login sai: "Email hoặc mật khẩu không đúng." trên form', (await textOf(page)).includes('Email hoặc mật khẩu không đúng'))
await fill('password', PASSWORD)
await button(page, 'Đăng nhập').click()
await page.waitForTimeout(1500)
await page.locator('[data-testid="header-avatar-btn"]').hover()
await page.waitForTimeout(300)
t = await textOf(page)
ok('Login đúng -> trang chủ, thấy avatar + Đăng xuất', !page.url().includes('/login') && t.includes('Đăng xuất'), page.url())

// 9. Tài khoản bị khóa
const admin = await adminCookie()
const list = await (await fetch(`${BE}/admin/users?keyword=${email}`, { headers: { Cookie: admin } })).json()
const uid = list.data.data[0].id
await post(`/admin/users/${uid}/lock`, {}, admin)
const prof = await page.evaluate(async (be) => {
  const r = await fetch(be + '/user/profile', { credentials: 'include' })
  return { status: r.status, body: await r.json() }
}, BE)
ok('Khóa: phiên đang mở bị 401 MSE00087', prof.status === 401 && prof.body.message?.user?.code === 'MSE00087', JSON.stringify(prof))

await ctx.clearCookies()
await loginViaUi(page, email)
ok('Login tài khoản khóa -> dialog "đang bị khóa"', (await textOf(page)).includes('đang bị khóa'))
await post(`/admin/users/${uid}/unlock`, {}, admin)

// 10. Tiếng Anh
await page.goto(FE + '/en/register', { waitUntil: 'networkidle' })
t = await textOf(page)
ok('/en/register hiển thị tiếng Anh', t.includes('Full name') && t.includes('Confirm password'), t.slice(0, 200))
await fill('name', 'A')
await fill('email', 'bad')
await page.locator('input[name="email"]').blur()
ok('Lỗi client tiếng Anh', (await textOf(page)).includes('Please enter the correct'))
await fill('email', existing)
await fill('password', PASSWORD)
await fill('confirmPassword', PASSWORD)
await button(page, 'Register').click()
await page.waitForTimeout(1200)
ok('Lỗi server theo ngôn ngữ giao diện (en)', (await textOf(page)).includes('already exists'))

// 11. Trang 404
await page.goto(FE + '/khong-ton-tai', { waitUntil: 'networkidle' })
t = await textOf(page)
ok('404 theo ngôn ngữ đã chọn (en)', t.includes('Page not found') && t.includes('Return to home'), t.slice(0, 200))
await ctx.clearCookies()
await page.goto(FE + '/khong-ton-tai', { waitUntil: 'networkidle' })
t = await textOf(page)
ok('404 mặc định tiếng Việt', t.includes('Không tìm thấy trang') && t.includes('Về trang chủ'), t.slice(0, 200))

ok('Không có lỗi JS chưa bắt (kể cả hydration)', errors.length === 0, errors.join('\n'))
await finish(browser)
