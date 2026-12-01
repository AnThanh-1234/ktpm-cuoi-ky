'use client'

import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Alert,
  Box,
  Button as MuiButton,
  Card,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Button } from '@/components/buttons'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { Role, PaymentMethod } from '@/shared/shared.enum'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import {
  ICheckoutResult,
  IPromotionPreview,
} from '@/shared/interfaces/order.interface'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { hideLoading, showLoading, showSnackBar } from '@/shared/shared.slice'
import { useRouter } from '@/app/routes'

export default function CheckoutPage() {
  const guard = useRequireRole([Role.CUSTOMER])
  const dispatch = useAppDispatch()
  const router = useRouter()
  const idempotencyKey = useRef<string | null>(null)
  const submitting = useRef(false)
  const previewRequestVersion = useRef(0)
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.COD,
  )
  const [voucherCode, setVoucherCode] = useState('')
  const [preview, setPreview] = useState<IPromotionPreview | null>(null)
  const [applyingVoucher, setApplyingVoucher] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const applyVoucher = async () => {
    if (address.trim().length < 5 || !voucherCode.trim() || applyingVoucher) {
      return
    }

    const requestVersion = ++previewRequestVersion.current
    const previewAddress = address.trim()
    const previewCode = voucherCode.trim()
    setApplyingVoucher(true)
    try {
      const response = await apiClient.post<
        IPromotionPreview,
        IBaseResponse<IPromotionPreview>
      >(PathApi.promotionApply, {
        voucherCode: previewCode,
        address: previewAddress,
      })
      if (previewRequestVersion.current === requestVersion) {
        setPreview(response?.data ?? null)
      }
    } catch {
      // apiClient presents the shared API error dialog.
    } finally {
      setApplyingVoucher(false)
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting.current) return

    submitting.current = true
    setIsSubmitting(true)
    const requestKey = (idempotencyKey.current ??= crypto.randomUUID())
    dispatch(showLoading())
    try {
      const response = await apiClient.post<
        ICheckoutResult,
        IBaseResponse<ICheckoutResult>
      >(
        PathApi.orderCheckout,
        {
          address,
          paymentMethod,
          voucherCode: voucherCode.trim() || null,
        },
        { headers: { 'Idempotency-Key': requestKey } },
      )
      if (response?.data) {
        if (typeof response.message === 'string') {
          dispatch(showSnackBar(response.message))
        }
        await router.push(`/checkout/result/${response.data.order.id}`)
      }
    } catch {
      // apiClient presents the shared API error dialog.
    } finally {
      submitting.current = false
      setIsSubmitting(false)
      dispatch(hideLoading())
    }
  }

  if (!guard.ready || !guard.allowed) return null

  return (
    <PageLayout
      title={trans(Lang.checkout.name)}
      subTitle={trans(Lang.checkout.subtitle)}
    >
      <Card sx={{ maxWidth: 720, mx: 'auto', p: 3 }}>
        <Box component="form" onSubmit={submit}>
          <Stack spacing={2}>
            <TextField
              required
              fullWidth
              multiline
              minRows={2}
              label={trans(Lang.checkout.address)}
              value={address}
              onChange={(event) => {
                setAddress(event.target.value)
                setPreview(null)
                previewRequestVersion.current++
                idempotencyKey.current = null
              }}
              inputProps={{ maxLength: 500, minLength: 5 }}
            />
            <TextField
              select
              fullWidth
              label={trans(Lang.checkout.payment_method)}
              value={paymentMethod}
              onChange={(event) => {
                setPaymentMethod(event.target.value as PaymentMethod)
                idempotencyKey.current = null
              }}
            >
              <MenuItem value={PaymentMethod.COD}>
                {trans(Lang.checkout.cod)}
              </MenuItem>
              <MenuItem value={PaymentMethod.MOMO}>
                {trans(Lang.checkout.momo)}
              </MenuItem>
            </TextField>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <TextField
                fullWidth
                label={trans(Lang.checkout.voucher)}
                value={voucherCode}
                onChange={(event) => {
                  setVoucherCode(event.target.value)
                  setPreview(null)
                  previewRequestVersion.current++
                  idempotencyKey.current = null
                }}
                inputProps={{ maxLength: 50 }}
              />
              <Button
                type="secondary"
                size="small"
                disabled={
                  applyingVoucher ||
                  !voucherCode.trim() ||
                  address.trim().length < 5
                }
                onClick={applyVoucher}
              >
                {trans(Lang.checkout.apply_voucher)}
              </Button>
            </Stack>
            {preview && (
              <Alert severity="info">
                <Stack spacing={0.5}>
                  <Typography>
                    {trans(Lang.checkout.item_discount)}:{' '}
                    {preview.promotion.itemsDiscount.toLocaleString()}
                  </Typography>
                  <Typography>
                    {trans(Lang.checkout.shipping_discount)}:{' '}
                    {preview.promotion.shippingDiscount.toLocaleString()}
                  </Typography>
                  <Typography variant="subtitle1">
                    {trans(Lang.checkout.promotion_preview)}:{' '}
                    {preview.promotion.finalPrice.toLocaleString()}
                  </Typography>
                </Stack>
              </Alert>
            )}
            <MuiButton
              type="submit"
              variant="contained"
              size="large"
              disabled={address.trim().length < 5 || isSubmitting}
            >
              {trans(Lang.checkout.submit)}
            </MuiButton>
          </Stack>
        </Box>
      </Card>
    </PageLayout>
  )
}
