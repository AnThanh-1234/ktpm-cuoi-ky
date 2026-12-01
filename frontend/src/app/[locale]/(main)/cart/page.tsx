/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import {
  Alert,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import { useFormatter } from 'next-intl'
import { Link, routes } from '@/app/routes'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { Role } from '@/shared/shared.enum'
import { trans } from '@/shared/utils'
import { useAppSelector } from '@/stores/hooks'
import { CartItemRow, styles, useCart } from '.'

export default function CartPage() {
  const format = useFormatter()
  const money = (value: number) =>
    format.number(value, { style: 'currency', currency: 'VND' })
  const guard = useRequireRole([Role.CUSTOMER])
  const customerId = useAppSelector((state) => state.shared.userInfo?.id)
  const { cart, loading, busy, error, retry, update, remove } = useCart(
    guard.allowed ? customerId : undefined,
  )

  if (!guard.ready || !guard.allowed) return null

  return (
    <PageLayout title={trans(Lang.cart.title)}>
      <Stack gap={2} sx={styles.container}>
        {error && (
          <Alert
            severity="error"
            action={<Button onClick={retry}>{trans(Lang.cart.retry)}</Button>}
          >
            {error}
          </Alert>
        )}
        {(loading || !customerId) && <CircularProgress size={28} />}
        {cart && cart.items.length === 0 && (
          <Typography>{trans(Lang.cart.empty)}</Typography>
        )}
        {cart?.items.map((item) => (
          <CartItemRow
            key={`${item.productId}:${item.variantId ?? ''}`}
            item={item}
            busy={busy}
            money={money}
            onQuantity={(quantity) =>
              void update(item.productId, quantity, item.variantId)
            }
            onRemove={() => void remove(item.productId, item.variantId)}
          />
        ))}
        {!!cart?.items.length && (
          <Paper variant="outlined" sx={styles.card}>
            <Typography>
              {trans(Lang.cart.total_quantity)}: {cart.totalQuantity}
            </Typography>
            <Typography variant="h6">
              {trans(Lang.cart.subtotal)}: {money(cart.subtotal)}
            </Typography>
          </Paper>
        )}
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Button component={Link} href={routes.home.path}>
            {trans(Lang.cart.continue_shopping)}
          </Button>
          {!!cart?.items.length &&
            cart.items.every((item) => item.isAvailable) &&
            !busy && (
              <Button
                variant="contained"
                component={Link}
                href={routes.checkout.path}
              >
                {trans(Lang.cart.checkout)}
              </Button>
            )}
        </Stack>
      </Stack>
    </PageLayout>
  )
}
