/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Button, Paper, Stack, Typography } from '@mui/material'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { ICartItemRowProps, styles } from '.'

export function CartItemRow({
  item,
  busy,
  money,
  onQuantity,
  onRemove,
}: ICartItemRowProps) {
  return (
    <Paper variant="outlined" sx={styles.card}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        gap={2}
        alignItems={{ sm: 'center' }}
      >
        <Stack flex={1}>
          <Typography variant="subtitle1">{item.name}</Typography>
          {item.variantLabel && (
            <Typography variant="body2" color="text.secondary">
              {item.variantLabel}
            </Typography>
          )}
          <Typography color="text.secondary">
            {money(item.unitPrice)}
          </Typography>
          {!item.isAvailable && (
            <Typography color="error">
              {trans(Lang.cart.unavailable)}
            </Typography>
          )}
        </Stack>
        <Stack direction="row" alignItems="center" gap={1}>
          <Button
            aria-label={trans(Lang.cart.decrease)}
            disabled={busy || item.quantity <= 1}
            onClick={() => onQuantity(item.quantity - 1)}
          >
            −
          </Button>
          <Typography>{item.quantity}</Typography>
          <Button
            aria-label={trans(Lang.cart.increase)}
            disabled={busy || !item.isAvailable || item.quantity >= 99}
            onClick={() => onQuantity(item.quantity + 1)}
          >
            +
          </Button>
        </Stack>
        <Typography>{money(item.quantity * item.unitPrice)}</Typography>
        <Button color="error" disabled={busy} onClick={onRemove}>
          {trans(Lang.cart.remove)}
        </Button>
      </Stack>
    </Paper>
  )
}
