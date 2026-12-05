import { ADMIN, BE, FE, button, createSuite, launch, loginViaUi, newSession, post, registerViaApi, requireServers, textOf, uniqueTag } from './lib.mjs'

await requireServers()
const { ok, finish } = createSuite('Đánh giá sản phẩm (module Review)')
const tag = uniqueTag()

const sellerLogin = await post('/auth/login', { email: 'seller@shop.local', password: 'Seller@123456' })
const sellerCookie = sellerLogin.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
const cats = await (await fetch(BE + '/categories')).json()
const prod = (await (await post('/seller/products', { name: `Review ${tag}`, description: 'mo ta', price: 120000, categoryId: cats.data[0].id, stock: 5 }, sellerCookie)).json()).data

const email = `rev.${tag}@e2e.test`
await registerViaApi({ name: `Nguyen Van ${tag}`, email })
const browser = await launch()
const s = await newSession(browser)
await loginViaUi(s.page, email)

// 1. Chưa mua: không có form, có thông báo
await s.page.goto(`${FE}/products/${prod.id}`, { waitUntil: 'networkidle' })
await s.page.getByTestId('product-reviews').waitFor()
await s.page.waitForTimeout(1200)
let t = await textOf(s.page)
ok('Chưa mua: hiện thông báo chỉ khách đã mua mới được đánh giá, không có form', /Chỉ khách đã mua/.test(t) && (await s.page.getByTestId('review-form').count()) === 0, t.slice(-300))
ok('Chưa có đánh giá: hiện "Chưa có đánh giá nào" và 0 đánh giá', /Chưa có đánh giá nào/.test(t) && /0 đánh giá/.test(t))

// 2. Mua hàng (MoMo giả lập) để được đánh giá
const cookies = (await s.ctx.cookies()).map((c) => `${c.name}=${c.value}`).join('; ')
await fetch(BE + '/cart/items', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookies }, body: JSON.stringify({ productId: prod.id, quantity: 1 }) })
await s.page.goto(`${FE}/checkout`, { waitUntil: 'networkidle' })
await s.page.locator('textarea').first().fill('12 Nguyen Hue, Quan 1, HCM')
await s.page.locator('.MuiSelect-select').last().click()
await s.page.getByText('Momo (mô phỏng)').last().click()
await button(s.page, 'Tạo đơn hàng').click()
await s.page.waitForURL(/checkout\/result\//, { timeout: 15000 }).catch(() => {})
await s.page.getByRole('button', { name: /Giả lập thanh toán thành công/i }).first().click({ timeout: 8000 })
await s.page.waitForTimeout(2500)

// 3. Đã mua: form hiện, gửi 5 sao
await s.page.goto(`${FE}/products/${prod.id}`, { waitUntil: 'networkidle' })
await s.page.getByTestId('review-form').waitFor({ timeout: 8000 }).catch(() => {})
ok('Đã mua: hiện form đánh giá', (await s.page.getByTestId('review-form').count()) === 1)
await s.page.getByTestId('review-rating-input').locator('label').nth(4).click({ force: true })
await s.page.getByTestId('review-comment-input').fill('Sản phẩm rất tốt')
await s.page.getByTestId('review-submit').click()
await s.page.getByTestId('review-item').first().waitFor({ timeout: 8000 }).catch(() => {})
t = await textOf(s.page)
ok('Gửi đánh giá: hiện trong danh sách, tên bị che, đánh dấu "Của bạn"', /Sản phẩm rất tốt/.test(t) && /N\*\*\*/.test(t) && /Của bạn/.test(t), t.slice(-400))
ok('Điểm trung bình 5 và 1 đánh giá', (await s.page.getByTestId('review-average').innerText()) === '5' && /1 đánh giá/.test(t))
ok('Đã đánh giá rồi thì ẩn form', (await s.page.getByTestId('review-form').count()) === 0)

// 4. Sửa → 3 sao
await s.page.getByTestId('review-edit').click()
await s.page.getByTestId('review-rating-input').locator('label').nth(2).click({ force: true })
await s.page.getByTestId('review-submit').click()
await s.page.waitForTimeout(1500)
ok('Sửa đánh giá xuống 3 sao: điểm trung bình = 3', (await s.page.getByTestId('review-average').innerText()) === '3')

// 5. Khách khác (chưa mua) gọi API trực tiếp → 403
const other = await registerViaApi({ name: `Khach ${tag}`, email: `rev2.${tag}@e2e.test` })
const lg = await post('/auth/login', { email: `rev2.${tag}@e2e.test`, password: 'Abcdef1!' })
const ck = lg.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
const forbidden = await post(`/products/${prod.id}/reviews`, { rating: 5 }, ck)
ok('Khách chưa mua gọi API đánh giá → 403', forbidden.status === 403, String(forbidden.status))

// 6. Admin gỡ đánh giá
const a = await newSession(browser)
await loginViaUi(a.page, ADMIN.email, ADMIN.password)
await a.page.goto(`${FE}/products/${prod.id}`, { waitUntil: 'networkidle' })
await a.page.getByTestId('review-item').first().waitFor({ timeout: 8000 })
ok('Admin thấy nút gỡ đánh giá, không có form', (await a.page.getByTestId('review-delete').count()) === 1 && (await a.page.getByTestId('review-form').count()) === 0)
await a.page.getByTestId('review-delete').click()
await a.page.waitForTimeout(1500)
t = await textOf(a.page)
ok('Admin gỡ xong: danh sách trống, 0 đánh giá', /Chưa có đánh giá nào/.test(t) && /0 đánh giá/.test(t), t.slice(-300))

await browser.close()
finish()
