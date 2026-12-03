import assert from 'node:assert/strict'
import {
  BE,
  FE,
  adminCookie,
  launch,
  loginViaUi,
  post,
  registerViaApi,
  requireServers,
  uniqueTag,
} from './lib.mjs'

await requireServers()
const tag = uniqueTag()
const email = `wallet-${tag}@e2e.test`
const parallelCode = `PARALLEL-${tag}`.toUpperCase()
const browserCode = `BROWSER-${tag}`.toUpperCase()
const admin = await adminCookie()
assert.ok(admin, 'Development Admin login failed')
for (const code of [parallelCode, browserCode]) {
  const response = await post(
    '/admin/vouchers',
    { code, kind: 'Fixed', value: 1000 },
    admin,
  )
  assert.equal(response.status, 200, await response.text())
}
const registered = await registerViaApi({
  name: 'Wallet E2E',
  email,
  role: 'Customer',
})
assert.equal(registered.status, 200, await registered.text())
const login = await post('/auth/login', { email, password: 'Abcdef1!' })
assert.equal(login.status, 200, await login.text())
const customer = login.headers
  .getSetCookie()
  .map((cookie) => cookie.split(';')[0])
  .join('; ')
const claims = await Promise.all(
  Array.from({ length: 8 }, () =>
    post('/promotions/vouchers/claim', { code: parallelCode }, customer),
  ),
)
const timestamps = await Promise.all(
  claims.map(async (response) => {
    const json = await response.json()
    assert.equal(response.status, 200, JSON.stringify(json))
    assert.equal(json.data.status, 'saved')
    return json.data.claimedAt
  }),
)
assert.equal(new Set(timestamps).size, 1)
const saved = await fetch(`${BE}/promotions/vouchers/saved`, {
  headers: { Cookie: customer },
})
assert.equal(saved.status, 200)
assert.equal(
  (await saved.json()).data.filter(
    ({ voucher }) => voucher.code === parallelCode,
  ).length,
  1,
)
console.log('PASS: eight concurrent claims returned one PostgreSQL record.')

const browser = await launch()
try {
  const context = await browser.newContext({
    locale: 'vi-VN',
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await loginViaUi(page, email)
  await page.goto(FE + '/vouchers')
  const card = page.getByText(browserCode, { exact: true }).locator('..')
  await card.getByRole('button', { name: 'Nhận voucher' }).click()
  await page.getByText('Đã lưu voucher.').waitFor()
  await page.reload()
  await page.getByRole('tab', { name: 'Voucher đã lưu' }).click()
  await page.getByText(browserCode, { exact: true }).waitFor()
  assert.equal(
    await card.getByRole('button', { name: 'Nhận voucher' }).count(),
    0,
  )
  for (const width of [320, 360, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    const layout = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }))
    assert.ok(
      layout.scroll <= layout.viewport,
      `Overflow at ${width}: ${JSON.stringify(layout)}`,
    )
    assert.equal(await page.getByRole('combobox').first().isVisible(), true)
    assert.equal(
      await page.getByRole('tab', { name: /đã lưu/i }).isVisible(),
      true,
    )
    console.log(
      `PASS: Wallet layout at ${width}px (${layout.scroll}/${layout.viewport}).`,
    )
  }
  console.log(
    'PASS: live Customer claim and wallet persistence after reload in Vietnamese at 390px.',
  )
} finally {
  await browser.close()
}
