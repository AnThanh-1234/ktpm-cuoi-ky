import { FE, createSuite, launch, loginViaUi, newSession, post, registerViaApi, requireServers, textOf, uniqueTag, button } from './lib.mjs'

await requireServers()
const { ok, finish } = createSuite('Checkout: voucher sai, MoMo giả lập, định dạng tiền')
const tag = uniqueTag()

const sellerLogin = await post('/auth/login', { email: 'seller@shop.local', password: 'Seller@123456' })
const sellerCookie = sellerLogin.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
const cats = await (await fetch((process.env.E2E_BE_URL ?? 'http://localhost:5119') + '/categories')).json()
const prod = (await (await post('/seller/products', { name: `Fix ${tag}`, description: 'mo ta', price: 150000, categoryId: cats.data[0].id, stock: 5 }, sellerCookie)).json()).data

const email = `fix.${tag}@e2e.test`
await registerViaApi({ name: `Khach ${tag}`, email })
const browser = await launch()
const s = await newSession(browser)
await loginViaUi(s.page, email)

// thêm vào giỏ qua API bằng cookie của phiên trình duyệt
const cookies = (await s.ctx.cookies()).map((c) => `${c.name}=${c.value}`).join('; ')
await fetch((process.env.E2E_BE_URL ?? 'http://localhost:5119') + '/cart/items', {
  method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookies }, body: JSON.stringify({ productId: prod.id, quantity: 1 }),
})

await s.page.goto(`${FE}/checkout`, { waitUntil: 'networkidle' })
await s.page.locator('textarea').first().fill('12 Nguyen Hue, Quan 1, HCM')
await s.page.getByPlaceholder('Mã giảm giá').or(s.page.locator('input').last()).first().fill('KHONGTONTAI99')
await s.page.getByRole('button', { name: 'Áp dụng mã giảm giá' }).click()
await s.page.waitForTimeout(1500)
let t = await textOf(s.page)
ok('Voucher sai: hiện thông báo lỗi trên trang checkout', /không hợp lệ|hết hạn|không tồn tại/i.test(t), t.slice(-400))

// đặt đơn MoMo (không voucher)
await s.page.getByPlaceholder('Mã giảm giá').fill('')
await s.page.locator('.MuiSelect-select').last().click()
await s.page.getByText('Momo (mô phỏng)').last().click()
await button(s.page, 'Tạo đơn hàng').click()
await s.page.waitForURL(/checkout\/result\//, { timeout: 15000 }).catch(() => {})
await s.page.waitForTimeout(1500)
t = await textOf(s.page)
ok('Đơn MoMo (dev mặc định): có nút giả lập thanh toán', /Giả lập thanh toán thành công/i.test(t), t.slice(0, 400))
ok('Tổng tiền định dạng vi-VN có ký hiệu ₫ (150.000 ₫ + ship)', /\d{2,3}\.\d{3} ₫/.test(t), t.slice(0, 400))
await s.page.getByRole('button', { name: /Giả lập thanh toán thành công/i }).first().click({ timeout: 8000 })
await s.page.waitForTimeout(2500)
t = await textOf(s.page)
ok('Sau khi giả lập thanh toán: đơn chuyển sang Paid', /bPaidb|Thanh toán hoàn tất/i.test(t), t.slice(0, 400))

await browser.close()
finish()
