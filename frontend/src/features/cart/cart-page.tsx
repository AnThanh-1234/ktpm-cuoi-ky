'use client'

import {
  Alert,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import { useFormatter, useTranslations } from 'next-intl'
import { Link, routes } from '@/app/routes'
import { PageLayout } from '@/components/page-layout'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { Role } from '@/shared/shared.enum'
import { useAppSelector } from '@/stores/hooks'
import { CartItemRow } from './cart-item-row'
import { useCart } from './use-cart'

export default function CartPage() {
  const t = useTranslations('cart')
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
    <PageLayout title={t('title')}>
      <Stack gap={2} sx={{ width: '100%', maxWidth: 960, mx: 'auto' }}>
        {error && (
          <Alert
            severity="error"
            action={<Button onClick={retry}>{t('retry')}</Button>}
          >
            {error}
          </Alert>
        )}
        {(loading || !customerId) && <CircularProgress size={28} />}
        {cart && cart.items.length === 0 && (
          <Typography>{t('empty')}</Typography>
        )}
        {cart?.items.map((item) => (
          <CartItemRow
            key={item.productId}
            item={item}
            busy={busy}
            money={money}
            onQuantity={(quantity) => void update(item.productId, quantity)}
            onRemove={() => void remove(item.productId)}
          />
        ))}
        {!!cart?.items.length && (
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography>
              {t('total_quantity')}: {cart.totalQuantity}
            </Typography>
            <Typography variant="h6">
              {t('subtotal')}: {money(cart.subtotal)}
            </Typography>
          </Paper>
        )}
        <Stack direction="row" gap={1} flexWrap="wrap">
          <Button component={Link} href={routes.home.path}>
            {t('continue_shopping')}
          </Button>
          {!!cart?.items.length &&
            cart.items.every((item) => item.isAvailable) &&
            !busy && (
              <Button
                variant="contained"
                component={Link}
                href={routes.checkout.path}
              >
                {t('checkout')}
              </Button>
            )}
        </Stack>
      </Stack>
    </PageLayout>
  )
}
