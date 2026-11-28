// Tiện ích dùng chung cho các kịch bản E2E (Playwright điều khiển trình duyệt thật).
import { chromium } from 'playwright-core'

export const FE = process.env.E2E_FE_URL ?? 'http://localhost:4000'
export const BE = process.env.E2E_BE_URL ?? 'http://localhost:5119'
export const ADMIN = {
  email: process.env.E2E_ADMIN_EMAIL ?? 'admin@shop.local',
  password: process.env.E2E_ADMIN_PASSWORD ?? 'Admin@123456',
}
/** Mật khẩu hợp lệ cho mọi user do E2E tạo. Email luôn có đuôi @e2e.test để dễ dọn. */
export const PASSWORD = 'Abcdef1!'
export const uniqueTag = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

/** Báo kết quả từng bước, tổng kết và thoát với mã lỗi nếu có bước hỏng. */
export function createSuite(title) {
  const results = []
  console.log(`\n=== ${title} ===`)
  return {
    ok(name, cond, extra = '') {
      results.push(!!cond)
      console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  -> ' + extra}`)
    },
    async finish(browser) {
      await browser?.close()
      const failed = results.filter((r) => !r).length
      console.log(`\n${title}: ${results.length - failed}/${results.length} passed`)
      process.exit(failed ? 1 : 0)
    },
  }
}

/** Dừng sớm, nói rõ lý do, nếu BE/FE chưa chạy. */
export async function requireServers() {
  const probe = async (url) => {
    try {
      return (await fetch(url)).ok
    } catch {
      return false
    }
  }
  const be = await probe(BE + '/health')
  const fe = await probe(FE + '/login')
  if (!be || !fe) {
    console.error(`Chưa sẵn sàng: BE ${BE} = ${be ? 'ok' : 'KHÔNG chạy'}, FE ${FE} = ${fe ? 'ok' : 'KHÔNG chạy'}.`)
    console.error('Xem frontend/e2e/README.md để biết cách bật.')
    process.exit(2)
  }
}

/** Trình duyệt cài sẵn trên máy (mặc định Edge). Đổi bằng E2E_BROWSER=chrome|chromium; E2E_HEADED=1 để xem. */
export const launch = () =>
  chromium.launch({
    channel: process.env.E2E_BROWSER ?? 'msedge',
    headless: !process.env.E2E_HEADED,
  })

/** Một phiên trình duyệt riêng (cookie riêng) kèm nhật ký gọi API và lỗi JS. */
export async function newSession(browser, locale = 'vi-VN') {
  const ctx = await browser.newContext({ locale })
  const page = await ctx.newPage()
  const calls = []
  const errors = []
  page.on('response', (r) => {
    if (r.url().startsWith(BE)) calls.push(`${r.request().method()} ${r.url().replace(BE, '')} ${r.status()}`)
  })
  page.on('pageerror', (e) => errors.push(String(e)))
  return { ctx, page, calls, errors }
}

export const textOf = async (page) => (await page.locator('body').innerText()).replace(/\s+/g, ' ')
export const cookiesOf = async (ctx) => Object.fromEntries((await ctx.cookies()).map((c) => [c.name, c]))
export const button = (page, label) => page.getByRole('button', { name: label, exact: true }).last()

/** Gọi thẳng BE (dùng để chuẩn bị dữ liệu / kiểm tra phía server). */
export const post = (path, body, cookie = '') =>
  fetch(BE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(body ?? {}),
  })

export async function registerViaApi({ name, email, role }) {
  return post('/auth/register', { name, email, password: PASSWORD, confirmPassword: PASSWORD, role })
}

/** Đăng nhập bằng form trên giao diện. */
export async function loginViaUi(page, email, password = PASSWORD) {
  await page.goto(FE + '/login', { waitUntil: 'networkidle' })
  await page.locator('input[name="email"]').fill(email)
  await page.locator('input[name="password"]').fill(password)
  await button(page, 'Đăng nhập').click()
  await page.waitForTimeout(1500)
}

/** Cookie của admin (qua API) để thao tác nền, vd khóa người dùng. */
export async function adminCookie() {
  const r = await post('/auth/login', ADMIN)
  return r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
}
