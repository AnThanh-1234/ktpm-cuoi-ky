import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { before, test } from 'node:test'
import {
  BE,
  PASSWORD,
  adminCookie,
  post,
  registerViaApi,
  uniqueTag,
} from './lib.mjs'

const testDatabase = process.env.PGDATABASE
assert.match(
  testDatabase ?? '',
  /^ecommerce_(checkout_wallet|voucher_lifecycle)_test(?:_\d+)?$/,
)
const psql = process.env.E2E_PSQL ?? 'psql'

function sql(query) {
  return execFileSync(
    psql,
    ['-X', '-w', '-At', '-v', 'ON_ERROR_STOP=1', '-c', query],
    { encoding: 'utf8' },
  ).trim()
}

async function data(response, expectedStatus = 200) {
  const body = await response.json()
  assert.equal(response.status, expectedStatus, JSON.stringify(body))
  return body.data
}

async function account(role) {
  const email = `voucher-${role.toLowerCase()}-${uniqueTag()}@e2e.test`
  await data(await registerViaApi({ name: 'Voucher lifecycle', email, role }))
  const login = await post('/auth/login', { email, password: PASSWORD })
  await data(login)
  return login.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ')
}

let admin
let seller
let categoryId
before(async () => {
  assert.equal(sql('select current_database()'), testDatabase)
  admin = await adminCookie()
  assert.ok(admin, 'Development Admin session is required')
  seller = await account('Seller')
  categoryId = (
    await data(
      await post(
        '/admin/categories',
        { name: `Voucher ${uniqueTag()}` },
        admin,
      ),
    )
  ).id
})

async function place(paymentMethod) {
  const customer = await account('Customer')
  const tag = uniqueTag()
  const product = await data(
    await post(
      '/seller/products',
      {
        categoryId,
        name: `Voucher stock ${tag}`,
        description: 'Voucher lifecycle regression',
        price: 100000,
        stock: 10,
      },
      seller,
    ),
  )
  const code = `LIFECYCLE-${tag}`.toUpperCase()
  await data(
    await post('/admin/vouchers', { code, kind: 'Fixed', value: 1000 }, admin),
  )
  await data(await post('/promotions/vouchers/claim', { code }, customer))
  const addItem = async () =>
    data(
      await post(
        '/cart/items',
        { productId: product.id, quantity: 2 },
        customer,
      ),
    )
  const checkout = async (expectedStatus = 200) =>
    data(
      await post(
        '/orders/checkout',
        {
          address: '123 Integration Test Road',
          paymentMethod,
          voucherCode: code,
        },
        customer,
      ),
      expectedStatus,
    )
  await addItem()
  const { order } = await checkout()
  const readOrder = async () =>
    data(
      await fetch(`${BE}/orders/${order.id}`, {
        headers: { Cookie: customer },
      }),
    )
  const readClaim = () =>
    JSON.parse(
      sql(`select json_build_object('orderId', order_id, 'usedAt', used_at)
    from promotion_customer_vouchers where voucher_code = '${code}' and customer_id = '${order.customerId}'`),
    )
  const readStock = () =>
    Number(
      sql(
        `select quantity from stock_items where product_id = '${product.id}'`,
      ),
    )
  const readVersion = () =>
    Number(sql(`select version from "order" where id = '${order.id}'`))
  const confirm = async () =>
    data(
      await post(
        `/seller/orders/${order.id}/status`,
        { status: 'Confirmed' },
        seller,
      ),
    )
  const callback = async (paid = true) =>
    data(
      await post('/payments/momo/callback', {
        orderId: order.id,
        paid: String(paid),
        reference: order.paymentReference,
      }),
    )
  assert.equal((await readOrder()).status, 'Pending')
  assert.deepEqual(readClaim(), { orderId: order.id, usedAt: null })
  assert.equal(readStock(), 8)
  return {
    order,
    readOrder,
    readClaim,
    readStock,
    readVersion,
    confirm,
    callback,
    addItem,
    checkout,
  }
}

test('A/C: MoMo pays first, seller confirmation consumes the voucher for the same order', async () => {
  const f = await place('momo')
  await f.callback()
  const paid = await f.readOrder()
  assert.equal(paid.status, 'Paid')
  assert.equal(paid.paymentReference, f.order.paymentReference)
  assert.deepEqual(f.readClaim(), { orderId: f.order.id, usedAt: null })
  await f.confirm()
  assert.equal((await f.readOrder()).status, 'Confirmed')
  const consumed = f.readClaim()
  assert.equal(consumed.orderId, f.order.id)
  assert.ok(consumed.usedAt)
  await f.addItem()
  await f.checkout(422)
  assert.deepEqual(f.readClaim(), consumed)
  assert.equal(f.readStock(), 8)
})

test('B: Duplicate MoMo callbacks do not change order version, stock or consumed timestamp', async () => {
  const f = await place('momo')
  await f.callback()
  const paidVersion = f.readVersion()
  await f.callback()
  await f.callback()
  assert.equal((await f.readOrder()).status, 'Paid')
  assert.equal(f.readVersion(), paidVersion)
  assert.deepEqual(f.readClaim(), { orderId: f.order.id, usedAt: null })
  assert.equal(f.readStock(), 8)
  await f.confirm()
  const consumed = f.readClaim()
  const confirmedVersion = f.readVersion()
  assert.equal(consumed.orderId, f.order.id)
  assert.ok(consumed.usedAt)
  await f.callback()
  await f.callback()
  assert.equal((await f.readOrder()).status, 'Confirmed')
  assert.equal(f.readVersion(), confirmedVersion)
  assert.deepEqual(f.readClaim(), consumed)
  assert.equal(f.readStock(), 8)
})

test('D: Unpaid MoMo callback keeps the reservation and permits later payment', async () => {
  const f = await place('momo')
  const pendingVersion = f.readVersion()
  await f.callback(false)
  assert.equal((await f.readOrder()).status, 'Pending')
  assert.equal(f.readVersion(), pendingVersion)
  assert.deepEqual(f.readClaim(), { orderId: f.order.id, usedAt: null })
  assert.equal(f.readStock(), 8)
  await f.callback()
  assert.equal((await f.readOrder()).status, 'Paid')
  assert.deepEqual(f.readClaim(), { orderId: f.order.id, usedAt: null })
  await f.confirm()
  assert.equal((await f.readOrder()).status, 'Confirmed')
  const consumed = f.readClaim()
  assert.equal(consumed.orderId, f.order.id)
  assert.ok(consumed.usedAt)
})

test('E: COD consumes on confirmation and repeated confirmation is idempotent', async () => {
  const f = await place('cod')
  await f.confirm()
  const confirmedVersion = f.readVersion()
  const consumed = f.readClaim()
  assert.equal(consumed.orderId, f.order.id)
  assert.ok(consumed.usedAt)
  await f.confirm()
  assert.equal((await f.readOrder()).status, 'Confirmed')
  assert.equal(f.readVersion(), confirmedVersion)
  assert.deepEqual(f.readClaim(), consumed)
  assert.equal(f.readStock(), 8)
})
