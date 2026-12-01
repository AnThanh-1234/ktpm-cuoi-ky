'use client'

import { useRef, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { parseApiError } from '@/shared/error-handler'
import type { IPromotionPreview } from '@/shared/interfaces/order.interface'
import { trans } from '@/shared/utils'
import { styles } from '.'

export function CartPromotion({
  disabled,
  revalidate,
  money,
}: {
  disabled: boolean
  revalidate: () => Promise<boolean>
  money: (amount: number) => string
}) {
  const [code, setCode] = useState('')
  const [address, setAddress] = useState('')
  const [preview, setPreview] = useState<IPromotionPreview>()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const inFlight = useRef(false)

  const clear = () => {
    setPreview(undefined)
    setError('')
  }
  const apply = async () => {
    if (inFlight.current || disabled) return
    inFlight.current = true
    setPending(true)
    clear()
    try {
      if (!(await revalidate())) return
      const response = await apiClient.post<IPromotionPreview>(
        PathApi.promotionApply,
        { voucherCode: code.trim(), address: address.trim() },
        {
          skipCancel: true,
          skipHandleBadRequest: true,
          skipHandleServerError: true,
        },
      )
      if (!response?.data?.promotion)
        throw new Error('Invalid Promotion API response')
      if (await revalidate()) setPreview(response.data)
    } catch (err) {
      setError(parseApiError(err).message || trans(Lang.cart.preview_error))
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }

  return (
    <Card sx={styles.card}>
      <Stack gap={2}>
        <Typography variant="h6">{trans(Lang.cart.preview)}</Typography>
        <TextField
          label={trans(Lang.cart.voucher_code)}
          value={code}
          disabled={pending}
          slotProps={{ htmlInput: { maxLength: 50 } }}
          onChange={(event) => {
            setCode(event.target.value)
            clear()
          }}
        />
        <TextField
          label={trans(Lang.cart.address)}
          value={address}
          disabled={pending}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          onChange={(event) => {
            setAddress(event.target.value)
            clear()
          }}
        />
        <Stack direction="row" gap={1}>
          <Button
            loading={pending}
            disabled={disabled || !code.trim() || address.trim().length < 5}
            onClick={apply}
          >
            {trans(Lang.cart.apply)}
          </Button>
          <Button
            disabled={pending || !code}
            onClick={() => {
              setCode('')
              clear()
            }}
          >
            {trans(Lang.cart.clear_voucher)}
          </Button>
        </Stack>
        {error && <Alert severity="error">{error}</Alert>}
        {preview && !disabled && (
          <Stack aria-live="polite">
            <Typography>
              {trans(Lang.cart.subtotal)}: {money(preview.subtotal)}
            </Typography>
            <Typography>
              {trans(Lang.cart.items_discount)}:{' '}
              {money(preview.promotion.itemsDiscount)}
            </Typography>
            <Typography>
              {trans(Lang.cart.shipping_fee)}: {money(preview.shippingFee)}
            </Typography>
            <Typography>
              {trans(Lang.cart.shipping_discount)}:{' '}
              {money(preview.promotion.shippingDiscount)}
            </Typography>
            <Typography>
              {trans(Lang.cart.estimated_total)}:{' '}
              {money(preview.promotion.finalPrice)}
            </Typography>
          </Stack>
        )}
      </Stack>
    </Card>
  )
}
