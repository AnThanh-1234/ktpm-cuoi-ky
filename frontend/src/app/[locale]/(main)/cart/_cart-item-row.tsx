/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Avatar, Button, Card, Stack, Typography } from '@mui/material'
import { Lang } from '@/i18n/lang'
import { resolveMediaUrl } from '@/shared/environment'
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
    <Card sx={styles.card}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        gap={2}
        alignItems={{ sm: 'center' }}
      >
        {item.imageUrl && (
          <Avatar
            src={resolveMediaUrl(item.imageUrl) ?? undefined}
            alt=""
            variant="rounded"
          />
        )}
        <Stack flex={1}>
          <Typography variant="subtitle1">{item.name}</Typography>
          {item.variantLabel && (
            <Typography variant="body2" color="text.secondary">
              {item.variantLabel}
            </Typography>
          )}
          {item.sku && (
            <Typography variant="body2" color="text.secondary">
              {item.sku}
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
        <Stack direction="row" alignItems="center" sx={styles.qtyBox}>
          <Button
            aria-label={trans(Lang.cart.decrease)}
            disabled={busy || item.quantity <= 1}
            onClick={() => onQuantity(item.quantity - 1)}
            sx={styles.qtyBtn}
          >
            −
          </Button>
          <Typography sx={styles.qtyValue}>{item.quantity}</Typography>
          <Button
            aria-label={trans(Lang.cart.increase)}
            disabled={busy || !item.isAvailable || item.quantity >= 99}
            onClick={() => onQuantity(item.quantity + 1)}
            sx={styles.qtyBtn}
          >
            +
          </Button>
        </Stack>
        <Typography sx={styles.lineTotal}>
          {money(item.quantity * item.unitPrice)}
        </Typography>
        <Button color="error" disabled={busy} onClick={onRemove}>
          {trans(Lang.cart.remove)}
        </Button>
      </Stack>
    </Card>
  )
}
