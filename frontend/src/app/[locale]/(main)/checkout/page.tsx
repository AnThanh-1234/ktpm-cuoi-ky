'use client'

import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Box, Card, Stack, Typography } from '@mui/material'
import { Button } from '@/components/buttons'
import { notifyCartUpdated } from '@/components/header'
import { Input } from '@/components/input'
import { Select } from '@/components/select'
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
import { parseApiError } from '@/shared/error-handler'
import { formatMoney, trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { hideLoading, showLoading, showSnackBar } from '@/shared/shared.slice'
import { useRouter } from '@/app/routes'

const promotionPreviewEnabled =
  process.env.NEXT_PUBLIC_PROMOTION_PREVIEW_ENABLED !== 'false'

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
  const [voucherError, setVoucherError] = useState('')
  const [checkoutError, setCheckoutError] = useState('')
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
    setPreview(null)
    setVoucherError('')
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
    } catch (error) {
      if (previewRequestVersion.current === requestVersion) {
        setVoucherError(parseApiError(error).message)
      }
    } finally {
      setApplyingVoucher(false)
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting.current) return

    submitting.current = true
    setIsSubmitting(true)
    setCheckoutError('')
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
        notifyCartUpdated()
        if (typeof response.message === 'string') {
          dispatch(showSnackBar(response.message))
        }
        await router.push(`/checkout/result/${response.data.order.id}`)
      }
    } catch (error) {
      const parsed = parseApiError(error)
      if (parsed.code === 'MSE10002') {
        setPreview(null)
        setVoucherError(parsed.message)
      } else {
        setCheckoutError(parsed.message)
      }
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
            <Input
              isRequired
              fullWidth
              multiline
              minRows={2}
              label={trans(Lang.checkout.address)}
              value={address}
              onChange={(value) => {
                setAddress(value)
                setPreview(null)
                setVoucherError('')
                setCheckoutError('')
                previewRequestVersion.current++
                idempotencyKey.current = null
              }}
              maxLength={500}
            />
            <Select
              label={trans(Lang.checkout.payment_method)}
              data={[
                {
                  value: PaymentMethod.COD,
                  label: trans(Lang.checkout.cod),
                  isNotTrans: true,
                },
                {
                  value: PaymentMethod.MOMO,
                  label: trans(Lang.checkout.momo),
                  isNotTrans: true,
                },
              ]}
              value={{
                value: paymentMethod,
                label:
                  paymentMethod === PaymentMethod.COD
                    ? trans(Lang.checkout.cod)
                    : trans(Lang.checkout.momo),
                isNotTrans: true,
              }}
              onChange={(option) => {
                if (
                  option.value === PaymentMethod.COD ||
                  option.value === PaymentMethod.MOMO
                ) {
                  setPaymentMethod(option.value)
                }
                idempotencyKey.current = null
              }}
            />
            {promotionPreviewEnabled && (
              <>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1}
                  alignItems={{ sm: 'flex-end' }}
                >
                  <Input
                    fullWidth
                    isRequired={false}
                    label={trans(Lang.checkout.voucher)}
                    value={voucherCode}
                    onChange={(value) => {
                      setVoucherCode(value)
                      setPreview(null)
                      setVoucherError('')
                      setCheckoutError('')
                      previewRequestVersion.current++
                      idempotencyKey.current = null
                    }}
                    maxLength={50}
                  />
                  <Button
                    type="secondary"
                    size="small"
                    htmlType="button"
                    sx={{ height: 42, whiteSpace: 'nowrap', flexShrink: 0 }}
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
                        {formatMoney(preview.promotion.itemsDiscount)}
                      </Typography>
                      <Typography>
                        {trans(Lang.checkout.shipping_discount)}:{' '}
                        {formatMoney(preview.promotion.shippingDiscount)}
                      </Typography>
                      <Typography variant="subtitle1">
                        {trans(Lang.checkout.promotion_preview)}:{' '}
                        {formatMoney(preview.promotion.finalPrice)}
                      </Typography>
                    </Stack>
                  </Alert>
                )}
                {voucherError && <Alert severity="error">{voucherError}</Alert>}
              </>
            )}
            {checkoutError && <Alert severity="error">{checkoutError}</Alert>}
            <Button
              htmlType="submit"
              size="large"
              disabled={address.trim().length < 5 || isSubmitting}
            >
              {trans(Lang.checkout.submit)}
            </Button>
          </Stack>
        </Box>
      </Card>
    </PageLayout>
  )
}
