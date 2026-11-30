'use client'

import { FormEvent, useState } from 'react'
import {
  Alert,
  Box,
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
import { ICheckoutResult } from '@/shared/interfaces/order.interface'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { hideLoading, showLoading, showSnackBar } from '@/shared/shared.slice'
import { Link } from '@/app/routes'

export default function CheckoutPage() {
  const guard = useRequireRole([Role.CUSTOMER])
  const dispatch = useAppDispatch()
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    PaymentMethod.COD,
  )
  const [voucherCode, setVoucherCode] = useState('')
  const [result, setResult] = useState<ICheckoutResult | null>(null)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    dispatch(showLoading())
    try {
      const response = await apiClient.post<
        ICheckoutResult,
        IBaseResponse<ICheckoutResult>
      >(PathApi.orderCheckout, {
        address,
        paymentMethod,
        voucherCode: voucherCode.trim() || null,
      })
      if (response?.data) {
        setResult(response.data)
        if (typeof response.message === 'string') {
          dispatch(showSnackBar(response.message))
        }
      }
    } catch {
      // apiClient presents the shared API error dialog.
    } finally {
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
              onChange={(event) => setAddress(event.target.value)}
              inputProps={{ maxLength: 500, minLength: 5 }}
            />
            <TextField
              select
              fullWidth
              label={trans(Lang.checkout.payment_method)}
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(event.target.value as PaymentMethod)
              }
            >
              <MenuItem value={PaymentMethod.COD}>
                {trans(Lang.checkout.cod)}
              </MenuItem>
              <MenuItem value={PaymentMethod.MOMO}>
                {trans(Lang.checkout.momo)}
              </MenuItem>
            </TextField>
            <TextField
              fullWidth
              label={trans(Lang.checkout.voucher)}
              value={voucherCode}
              onChange={(event) => setVoucherCode(event.target.value)}
              inputProps={{ maxLength: 50 }}
            />
            <Button
              type="primary"
              size="large"
              disabled={address.trim().length < 5}
            >
              {trans(Lang.checkout.submit)}
            </Button>
          </Stack>
        </Box>

        {result && (
          <Stack spacing={1} sx={{ mt: 3 }} role="status">
            <Alert severity="success">{trans(Lang.checkout.result)}</Alert>
            <Typography>
              {trans(Lang.orders.status)}: {result.order.status}
            </Typography>
            <Typography>
              {trans(Lang.orders.total)}: {result.order.total.toLocaleString()}
            </Typography>
            {result.paymentUrl && (
              <>
                <Alert severity="info">
                  {trans(Lang.checkout.mock_payment)}
                </Alert>
                <Typography component="code" sx={{ overflowWrap: 'anywhere' }}>
                  {result.paymentUrl}
                </Typography>
              </>
            )}
            <Link href={PathApi.order(result.order.id)}>
              {trans(Lang.orders.detail)}
            </Link>
          </Stack>
        )}
      </Card>
    </PageLayout>
  )
}
