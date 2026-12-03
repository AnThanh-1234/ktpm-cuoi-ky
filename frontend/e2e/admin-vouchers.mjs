import { ADMIN, FE, createSuite, launch, loginViaUi, newSession, requireServers, textOf, uniqueTag } from './lib.mjs'

await requireServers()
const { ok, finish } = createSuite('Admin: quản lý voucher')
const code = `E2E${uniqueTag()}`.toUpperCase().slice(0, 14)

const browser = await launch()
const a = await newSession(browser)
await loginViaUi(a.page, ADMIN.email, ADMIN.password)
let t = await textOf(a.page)
ok('Header Admin có liên kết Voucher', /Voucher/.test(t), t.slice(0, 250))

await a.page.goto(`${FE}/admin/vouchers`, { waitUntil: 'networkidle' })
await a.page.waitForTimeout(1500)
t = await textOf(a.page)
ok('Trang /admin/vouchers hiện tiêu đề và voucher mẫu DEMO10', /quản lý voucher/i.test(t) && t.includes('DEMO10'), t.slice(0, 300))

// tạo
await a.page.getByRole('button', { name: 'Thêm voucher', exact: true }).click()
await a.page.locator('input[name="code"]').fill(code)
await a.page.locator('input[name="value"]').fill('15000')
await a.page.getByRole('button', { name: 'Lưu', exact: true }).click()
await a.page.waitForTimeout(1500)
await a.page.locator('tr', { hasText: code }).first().waitFor({ timeout: 8000 }).catch(() => {})
const created = (await a.page.locator('tr', { hasText: code }).first().innerText().catch(() => '')).replace(/s+/g, ' ')
ok('Tạo voucher cố định 15.000 ₫ → hiện trong bảng', created.includes(code) && created.includes('15.000'), created)

// tạo trùng -> lỗi
await a.page.getByRole('button', { name: 'Thêm voucher', exact: true }).click()
await a.page.locator('input[name="code"]').fill(code)
await a.page.locator('input[name="value"]').fill('1000')
await a.page.getByRole('button', { name: 'Lưu', exact: true }).click()
await a.page.waitForTimeout(1200)
t = await textOf(a.page)
ok('Tạo trùng mã: hiện lỗi, không tạo thêm dòng', (await a.page.locator('tr', { hasText: code }).count()) === 1 && /lỗi|tồn tại|đã có|trùng/i.test(t), t.slice(0, 400))
await a.page.getByRole('button', { name: 'OK', exact: true }).click()
await a.page.getByRole('button', { name: 'Hủy', exact: true }).click()
await a.page.waitForTimeout(400)

// sửa
const row = a.page.locator('tr', { hasText: code })
await row.getByRole('button', { name: 'Sửa', exact: true }).click()
await a.page.locator('input[name="value"]').fill('20000')
await a.page.getByRole('button', { name: 'Lưu', exact: true }).click()
await a.page.waitForTimeout(1500)
t = await textOf(a.page)
const rowText = (await a.page.locator('tr', { hasText: code }).innerText()).replace(/s+/g, ' ')
ok('Sửa giá trị thành 20.000 ₫', rowText.includes('20.000') && !rowText.includes('15.000'), rowText)

// xóa
await a.page.locator('tr', { hasText: code }).getByRole('button', { name: 'Xóa', exact: true }).click()
await a.page.waitForTimeout(400)
await a.page.getByRole('button', { name: 'Xóa', exact: true }).last().click()
await a.page.waitForTimeout(1500)
t = await textOf(a.page)
ok('Xóa voucher → biến mất khỏi bảng', !t.includes(code), t.slice(0, 300))

// phân quyền
const c = await newSession(browser)
await c.page.goto(`${FE}/admin/vouchers`, { waitUntil: 'networkidle' })
await c.page.waitForTimeout(1200)
ok('Khách chưa đăng nhập bị chuyển về /login', /\/login/.test(c.page.url()), c.page.url())

await browser.close()
finish()
