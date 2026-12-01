/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import {
  Alert,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Stack,
  Typography,
} from '@mui/material'
import { useFormatter } from 'next-intl'
import { useState } from 'react'
import { Link, routes, useRouter } from '@/app/routes'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { Role } from '@/shared/shared.enum'
import { trans } from '@/shared/utils'
import { useAppSelector } from '@/stores/hooks'
import { CartItemRow, styles, useCart } from '.'
import { CartPromotion } from './_cart-promotion'
import { cartSignature, itemKey } from './_use-cart'

export default function CartPage() {
  const guard = useRequireRole([Role.CUSTOMER])
  const customerId = useAppSelector((state) => state.shared.userInfo?.id)
  if (!guard.ready || !guard.allowed || !customerId) return null
  return <CustomerCart key={customerId} customerId={customerId} />
}

function CustomerCart({ customerId }: { customerId: string }) {
  const format = useFormatter()
  const router = useRouter()
  const money = (value: number) =>
    format.number(value, { style: 'currency', currency: 'VND' })
  const {
    cart,
    loading,
    busy,
    error,
    refresh,
    update,
    remove,
    needsConfirmation,
    confirm,
  } = useCart(customerId)
  const [excluded, setExcluded] = useState<Set<string>>(new Set())
  const items = cart?.items ?? []
  const selected = items.filter((item) => !excluded.has(itemKey(item)))
  const allSelected = items.length > 0 && selected.length === items.length
  const ready =
    allSelected &&
    items.every((item) => item.isAvailable) &&
    !loading &&
    !busy &&
    !needsConfirmation &&
    !error
  const snapshot = cartSignature(items)

  const revalidate = async () => {
    const next = await refresh()
    return !!next && cartSignature(next.items) === snapshot
  }

  return (
    <PageLayout title={trans(Lang.cart.title)}>
      <Stack gap={2} sx={styles.container}>
        {error && (
          <Alert
            severity="error"
            action={
              <Button onClick={() => void refresh()}>
                {trans(Lang.cart.retry)}
              </Button>
            }
          >
            {error}
          </Alert>
        )}
        {loading && !cart && (
          <CircularProgress size={28} aria-label={trans(Lang.cart.title)} />
        )}
        {needsConfirmation && (
          <Alert
            severity="warning"
            action={
              <Button onClick={confirm}>{trans(Lang.cart.confirm)}</Button>
            }
          >
            {trans(Lang.cart.changed)}
          </Alert>
        )}
        {cart && cart.items.length === 0 && (
          <Typography>{trans(Lang.cart.empty)}</Typography>
        )}
        {!!items.length && (
          <FormControlLabel
            label={trans(Lang.cart.select_all)}
            control={
              <Checkbox
                disabled={loading || busy}
                checked={allSelected}
                indeterminate={selected.length > 0 && !allSelected}
                onChange={(_, checked) =>
                  setExcluded(new Set(checked ? [] : items.map(itemKey)))
                }
              />
            }
          />
        )}
        {items.map((item) => (
          <Stack key={itemKey(item)} direction="row" alignItems="center">
            <Checkbox
              disabled={loading || busy}
              checked={!excluded.has(itemKey(item))}
              slotProps={{
                input: {
                  'aria-label': [item.name, item.variantLabel]
                    .filter(Boolean)
                    .join(' '),
                },
              }}
              onChange={(_, checked) =>
                setExcluded((previous) => {
                  const next = new Set(previous)
                  if (checked) next.delete(itemKey(item))
                  else next.add(itemKey(item))
                  return next
                })
              }
            />
            <Stack flex={1} minWidth={0}>
              <CartItemRow
                item={item}
                busy={busy || loading}
                money={money}
                onQuantity={(quantity) =>
                  void update(item.productId, quantity, item.variantId)
                }
                onRemove={() => void remove(item.productId, item.variantId)}
              />
            </Stack>
          </Stack>
        ))}
        {!!cart?.items.length && (
          <Card sx={styles.card}>
            <Typography>
              {trans(Lang.cart.total_quantity)}:{' '}
              {selected.reduce((total, item) => total + item.quantity, 0)}
            </Typography>
            <Typography variant="h6">
              {trans(Lang.cart.subtotal)}:{' '}
              {money(
                selected.reduce(
                  (total, item) => total + item.quantity * item.unitPrice,
                  0,
                ),
              )}
            </Typography>
          </Card>
        )}
        <Stack
          direction="row"
          gap={1.5}
          flexWrap="wrap"
          justifyContent="space-between"
        >
          <Button variant="outlined" component={Link} href={routes.home.path}>
            {trans(Lang.cart.continue_shopping)}
          </Button>
          {!!items.length && (
            <Button
              variant="contained"
              disabled={!ready}
              onClick={async () => {
                if (await revalidate()) router.push(routes.checkout.path)
              }}
            >
              {trans(Lang.cart.checkout)}
            </Button>
          )}
        </Stack>
        {!!items.length && !allSelected && (
          <Alert severity="info">{trans(Lang.cart.whole_cart)}</Alert>
        )}
        {allSelected && (
          <CartPromotion
            key={snapshot}
            disabled={!ready}
            revalidate={revalidate}
            money={money}
          />
        )}
      </Stack>
    </PageLayout>
  )
}
