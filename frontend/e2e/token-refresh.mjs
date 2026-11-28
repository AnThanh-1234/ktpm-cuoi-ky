// Tự refresh token khi JWT hết hạn.
// YÊU CẦU: BE chạy với JWT sống 1 phút:  Jwt__AccessMinutes=1  (kịch bản chờ ~70 giây).
import { FE, PASSWORD, button, createSuite, launch, newSession, registerViaApi, requireServers, textOf, uniqueTag } from './lib.mjs'

await requireServers()
const { ok, finish } = createSuite('Tự refresh token (cần Jwt__AccessMinutes=1)')
const email = `refresh.${uniqueTag()}@e2e.test`
await registerViaApi({ name: 'Refresh User', email })

const browser = await launch()
const { ctx, page, calls, errors } = await newSession(browser)

await page.goto(FE + '/login', { waitUntil: 'networkidle' })
await page.locator('input[name="email"]').fill(email)
await page.locator('input[name="password"]').fill(PASSWORD)
await button(page, 'Đăng nhập').click()
await page.waitForTimeout(1500)
ok('Đăng nhập thành công', (await textOf(page)).includes('Refresh User'))

const tokenCookie = async () => (await ctx.cookies()).find((c) => c.name === 'APP_TOKEN')?.value
const before = await tokenCookie()
console.log('... chờ JWT hết hạn (~70s)')
await new Promise((r) => setTimeout(r, 70_000))

calls.length = 0
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
const t = await textOf(page)
const after = await tokenCookie()

console.log('API sau khi reload:\n  ' + calls.join('\n  '))
ok('Cookie access token vẫn còn sau khi JWT hết hạn', !!before)
ok('BE trả 401 (token hết hạn) cho GET /user/profile', calls.includes('GET /user/profile 401'), calls.join(' | '))
ok('FE tự gọi GET /auth/refresh-token -> 200', calls.includes('GET /auth/refresh-token 200'), calls.join(' | '))
ok('FE gọi lại GET /user/profile -> 200', calls.includes('GET /user/profile 200'), calls.join(' | '))
ok('Token mới được cấp (cookie đổi giá trị)', after && after !== before)
ok('Vẫn đăng nhập, KHÔNG bị đá về /login', !page.url().includes('/login') && t.includes('Refresh User') && t.includes('Đăng xuất'), page.url())
ok('Không hiện dialog lỗi', !t.includes('hết hạn') && !t.includes('Lỗi'), t.slice(0, 200))
ok('Không có lỗi JS chưa bắt', errors.length === 0, errors.join('\n'))
await ctx.close()
await finish(browser)
