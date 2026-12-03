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
const firstEmail = `cart-${tag}@e2e.test`
const secondEmail = `cart-other-${tag}@e2e.test`
const sellerEmail = `cart-seller-${tag}@e2e.test`
const code = `CART-${tag}`.toUpperCase()
const itemName = `Cart shirt ${tag}`
const admin = await adminCookie()
assert.ok(admin, 'Development Admin login failed')
const data = async (response) => {
  const json = await response.json()
  assert.equal(response.status, 200, JSON.stringify(json))
  return json.data
}

for (const [email, role] of [
  [firstEmail, 'Customer'],
  [secondEmail, 'Customer'],
  [sellerEmail, 'Seller'],
]) {
  await data(await registerViaApi({ name: 'Cart E2E', email, role }))
}
const sellerLogin = await post('/auth/login', {
  email: sellerEmail,
  password: 'Abcdef1!',
})
assert.equal(sellerLogin.status, 200)
const seller = sellerLogin.headers
  .getSetCookie()
  .map((cookie) => cookie.split(';')[0])
  .join('; ')
const category = await data(
  await post('/admin/categories', { name: `Cart ${tag}` }, admin),
)
const product = await data(
  await post(
    '/seller/products',
    {
      categoryId: category.id,
      name: itemName,
      description: 'Cart variants for Playwright regression',
      price: 100,
      variants: [
        { sku: 'RED', price: 100, stock: 8, attributes: { Color: 'Red' } },
        { sku: 'BLUE', price: 200, stock: 8, attributes: { Color: 'Blue' } },
      ],
    },
    seller,
  ),
)
await data(
  await post('/admin/vouchers', { code, kind: 'Fixed', value: 10 }, admin),
)

const browser = await launch()
try {
  const first = await browser.newContext({ locale: 'vi-VN' })
  const page = await first.newPage()
  for (const path of ['/cart', '/vouchers']) {
    await page.goto(FE + path)
    assert.equal(new URL(page.url()).pathname, '/login')
  }
  await loginViaUi(page, firstEmail)
  const authCookie = (await first.cookies()).find(
    ({ name }) => name === 'APP_TOKEN',
  )
  assert.ok(authCookie?.httpOnly, 'Expected the actual HttpOnly access cookie')
  const cookie = (await first.cookies())
    .map(({ name, value }) => `${name}=${value}`)
    .join('; ')
  for (const variant of product.variants) {
    await data(
      await post(
        '/cart/items',
        { productId: product.id, variantId: variant.id, quantity: 1 },
        cookie,
      ),
    )
  }
  await page.goto(FE + '/cart')
  const checkout = page.getByRole('button', { name: 'Đặt hàng', exact: true })
  const blue = page.getByRole('checkbox', { name: /Color: Blue/ })
  await blue.uncheck()
  assert.equal(await checkout.isDisabled(), true)
  await page.getByRole('checkbox', { name: 'Chọn tất cả sản phẩm' }).check()
  await page.getByRole('button', { name: 'Tăng số lượng' }).first().click()
  await page.getByText(/Tổng số lượng: 3/).waitFor()
  await page.getByRole('textbox', { name: 'Mã voucher' }).fill(code)
  await page
    .getByRole('textbox', { name: 'Địa chỉ giao hàng' })
    .fill('123 Test Road')
  await page.getByRole('button', { name: 'Xem trước giảm giá' }).click()
  await page.getByRole('alert').first().waitFor()
  assert.equal(await page.getByText(/Tổng tiền ước tính/).count(), 0)

  await page.goto(FE + '/vouchers')
  const card = page.getByText(code, { exact: true }).locator('..')
  await card.getByRole('button', { name: 'Nhận voucher' }).click()
  await page.getByText('Đã lưu voucher.').waitFor()
  await page.reload()
  await page.getByRole('tab', { name: 'Voucher đã lưu' }).click()
  await page.getByText(code, { exact: true }).waitFor()

  const second = await browser.newContext({ locale: 'vi-VN' })
  const other = await second.newPage()
  await loginViaUi(other, secondEmail)
  await other.goto(FE + '/vouchers')
  await other.getByRole('tab', { name: 'Voucher đã lưu' }).click()
  await other.getByText('Nhóm này chưa có voucher.').waitFor()
  assert.equal(await other.getByText(code, { exact: true }).count(), 0)
  await second.close()

  await page.goto(FE + '/cart')
  await page.getByRole('textbox', { name: 'Mã voucher' }).fill(code)
  await page
    .getByRole('textbox', { name: 'Địa chỉ giao hàng' })
    .fill('123 Test Road')
  await page.getByRole('button', { name: 'Xem trước giảm giá' }).click()
  await page.getByText(/Tổng tiền ước tính/).waitFor()
  await page
    .getByRole('textbox', { name: 'Địa chỉ giao hàng' })
    .fill('456 Test Road')
  assert.equal(await page.getByText(/Tổng tiền ước tính/).count(), 0)
  await page.getByRole('button', { name: 'Xóa', exact: true }).first().click()
  await page
    .getByRole('checkbox', { name: new RegExp(itemName) })
    .first()
    .waitFor()
  await page.getByText(/Tổng số lượng: 1$/).waitFor()
  const saved = await data(
    await fetch(BE + '/promotions/vouchers/saved', {
      headers: { Cookie: cookie },
    }),
  )
  assert.equal(saved.find((claim) => claim.voucher.code === code).usedAt, null)
  console.log(
    'PASS: authenticated Cart and Wallet, per-customer claims, SKU updates, preview ownership and invalidation.',
  )
} finally {
  await browser.close()
}
