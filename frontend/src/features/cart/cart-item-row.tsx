'use client'

import { Button, Paper, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { CartItem } from './cart-api'

interface Props {
  item: CartItem
  busy: boolean
  money: (amount: number) => string
  onQuantity: (quantity: number) => void
  onRemove: () => void
}

export function CartItemRow({
  item,
  busy,
  money,
  onQuantity,
  onRemove,
}: Props) {
  const t = useTranslations('cart')
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        gap={2}
        alignItems={{ sm: 'center' }}
      >
        <Stack flex={1}>
          <Typography variant="subtitle1">{item.name}</Typography>
          <Typography color="text.secondary">
            {money(item.unitPrice)}
          </Typography>
          {!item.isAvailable && (
            <Typography color="error">{t('unavailable')}</Typography>
          )}
        </Stack>
        <Stack direction="row" alignItems="center" gap={1}>
          <Button
            aria-label={t('decrease')}
            disabled={busy || item.quantity <= 1}
            onClick={() => onQuantity(item.quantity - 1)}
          >
            −
          </Button>
          <Typography>{item.quantity}</Typography>
          <Button
            aria-label={t('increase')}
            disabled={busy || !item.isAvailable || item.quantity >= 99}
            onClick={() => onQuantity(item.quantity + 1)}
          >
            +
          </Button>
        </Stack>
        <Typography>{money(item.quantity * item.unitPrice)}</Typography>
        <Button color="error" disabled={busy} onClick={onRemove}>
          {t('remove')}
        </Button>
      </Stack>
    </Paper>
  )
}
