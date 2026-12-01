import assert from 'node:assert/strict'
import { FE, launch } from './lib.mjs'

// Browser UI regression with HTTP fixtures. Backend authorization and persistence are tested separately.
const browser = await launch()
try {
  const context = await browser.newContext({
    locale: 'en-US',
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await context.addCookies([
    { name: 'APP_TOKEN', value: 'browser-fixture', url: FE },
  ])
  const customerId = 'db324725-b356-403a-9dcc-5822cb2f4295'
  const productId = 'a8e025d3-ddca-404c-bd59-9e165f0ea03e'
  let malformed = true
  let claimed = false
  let rejectClaim = true
  let rejectQuantity = false
  let previewRequests = 0
  const rows = [
    {
      productId,
      variantId: 'red',
      variantLabel: 'Red',
      name: 'Shirt',
      quantity: 1,
      unitPrice: 100,
      isAvailable: true,
    },
    {
      productId,
      variantId: 'blue',
      variantLabel: 'Blue',
      name: 'Shirt',
      quantity: 1,
      unitPrice: 200,
      isAvailable: true,
    },
  ]
  const voucher = {
    code: 'SAVE',
    kind: 'Fixed',
    value: 10,
    minimumSubtotal: 0,
    expiresAt: null,
    freeShipping: false,
    isActive: true,
  }
  const wallet = () => ({
    voucher,
    status: claimed ? 'saved' : 'available',
    claimedAt: claimed ? '2026-12-01T00:00:00Z' : null,
    usedAt: null,
  })
  const cart = () => ({
    customerId,
    items: rows,
    subtotal: rows.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    ),
    totalQuantity: rows.reduce((sum, item) => sum + item.quantity, 0),
  })
  await page.route(
    /\/(user\/profile|cart(?:\/items\/[^?]+)?|promotions\/(?:apply|vouchers(?:\/saved|\/claim)?))(?:\?.*)?$/,
    async (route) => {
      const request = route.request()
      if (
        request.resourceType() === 'document' ||
        !['xhr', 'fetch'].includes(request.resourceType())
      )
        return route.continue()
      const url = new URL(request.url())
      if (url.origin === new URL(FE).origin) return route.continue()
      const data = (value) =>
        route.fulfill({ json: { statusCode: 200, message: '', data: value } })
      switch (url.pathname) {
        case '/user/profile':
          return data({
            id: customerId,
            name: 'Buyer',
            role: 'Customer',
            email: 'buyer@e2e.test',
            language: 'en',
          })
        case '/cart':
          return data(malformed ? undefined : cart())
        case '/promotions/vouchers':
          return data([wallet()])
        case '/promotions/vouchers/saved':
          return data(claimed ? [wallet()] : [])
        case '/promotions/vouchers/claim':
          if (rejectClaim)
            return route.fulfill({
              status: 400,
              json: { message: { code: 'MSE10002' } },
            })
          assert.deepEqual(request.postDataJSON(), { code: 'SAVE' })
          claimed = true
          return data(wallet())
        case '/promotions/apply':
          previewRequests++
          assert.deepEqual(Object.keys(request.postDataJSON()).sort(), [
            'address',
            'voucherCode',
          ])
          return data({
            subtotal: 400,
            shippingFee: 50,
            promotion: {
              itemsDiscount: 10,
              shippingDiscount: 0,
              finalPrice: 440,
            },
          })
        default:
          if (url.pathname === '/cart/items/' + productId) {
            const index = rows.findIndex(
              (row) => row.variantId === url.searchParams.get('variantId'),
            )
            assert.ok(index >= 0)
            if (request.method() === 'DELETE') rows.splice(index, 1)
            else {
              if (rejectQuantity)
                return route.fulfill({
                  status: 400,
                  json: { message: { code: 'MSE10001' } },
                })
              rows[index].quantity = request.postDataJSON().quantity
            }
            return data(cart())
          }
          return route.continue()
      }
    },
  )

  await page.goto(FE + '/en/cart')
  await page
    .getByRole('alert')
    .filter({ has: page.getByRole('button', { name: /retry|try again/i }) })
    .waitFor()
  malformed = false
  await page.getByRole('button', { name: /retry|try again/i }).click()
  const all = page.getByRole('checkbox', { name: 'Select all items' })
  const blue = page.getByRole('checkbox', { name: 'Shirt Blue' })
  const checkout = page.getByRole('button', { name: 'Checkout', exact: true })
  await blue.uncheck()
  assert.equal(await checkout.isDisabled(), true)
  assert.match(await page.getByText(/^Subtotal:/).innerText(), /100/)
  await all.check()
  await all.uncheck()
  assert.equal(await checkout.isDisabled(), true)
  await all.check()
  rows[0].quantity = 2
  await checkout.click()
  await page.getByRole('button', { name: 'Confirm selection' }).click()
  assert.match(page.url(), /\/cart$/)
  await page.getByLabel('Voucher code').fill('SAVE')
  await page.getByLabel('Delivery address').fill('123 Test Road')
  await page.getByRole('button', { name: 'Preview discount' }).click()
  await page.getByText(/Estimated total:.*440/).waitFor()
  await page.getByLabel('Delivery address').fill('456 Test Road')
  assert.equal(await page.getByText(/Estimated total:/).count(), 0)
  assert.equal(previewRequests, 1)
  await blue.uncheck()
  assert.equal(await page.getByLabel('Voucher code').count(), 0)
  await page.reload()
  await blue.waitFor()
  assert.equal(await blue.isChecked(), true)
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  )
  await page.getByRole('button', { name: 'Increase quantity' }).first().click()
  await page.getByText(/^Subtotal:.*500/).waitFor()
  assert.deepEqual(
    rows.map((row) => row.quantity),
    [3, 1],
  )
  rejectQuantity = true
  await page.getByRole('button', { name: 'Increase quantity' }).first().click()
  await page.getByText('Error: out of stock').waitFor()
  assert.deepEqual(
    rows.map((row) => row.quantity),
    [3, 1],
  )
  await page.getByRole('button', { name: 'Remove', exact: true }).last().click()
  await blue.waitFor({ state: 'detached' })
  await page.getByText(/^Subtotal:.*300/).waitFor()
  await checkout.click()
  await page.waitForURL('**/checkout')

  await page.getByRole('button', { name: 'Vouchers', exact: true }).click()
  const claim = page.getByRole('button', { name: 'Claim voucher' })
  await claim.click()
  await page
    .getByText('Could not load or save vouchers. Please try again.')
    .waitFor()
  rejectClaim = false
  await claim.click()
  await page.getByText('Voucher saved.').waitFor()
  await page.getByRole('tab', { name: 'Saved vouchers' }).click()
  await page.getByText('SAVE', { exact: true }).waitFor()
  assert.equal(await claim.count(), 0)
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  )
  console.log(
    'PASS: malformed Cart, selection and reload, stale Cart confirmation, preview invalidation, and Customer Voucher Wallet at 390px.',
  )
} finally {
  await browser.close()
}
