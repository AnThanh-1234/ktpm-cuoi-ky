'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import {
  Alert,
  Button as MuiButton,
  Card,
  Chip,
  Stack,
  Typography,
} from '@mui/material'
import { PageLayout } from '@/components/page-layout'
import { Link } from '@/app/routes'
import { Lang } from '@/i18n/lang'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { OrderStatus, PaymentMethod, Role } from '@/shared/shared.enum'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IOrder } from '@/shared/interfaces/order.interface'
import { formatMoney, trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { hideLoading, showLoading } from '@/shared/shared.slice'

// Nút chỉ là gợi ý giao diện; BE (MockPaymentCallbackPolicy) mới là cổng chặn: chỉ Development + AppMode=Mock.
const mockPaymentEnabled =
  (process.env.NEXT_PUBLIC_APP_MODE ?? 'Mock') === 'Mock'

export default function CheckoutResultPage() {
  const guard = useRequireRole([Role.CUSTOMER])
  const { id: orderId } = useParams<{ id: string }>()
  const dispatch = useAppDispatch()
  const [order, setOrder] = useState<IOrder | null>(null)

  const loadOrder = useCallback(async () => {
    try {
      const response = await apiClient.get<IOrder, IBaseResponse<IOrder>>(
        PathApi.order(orderId),
      )
      setOrder(response?.data ?? null)
    } catch {
      // apiClient presents the shared API error dialog.
    }
  }, [orderId])

  useEffect(() => {
    if (!guard.allowed || !orderId) return

    let active = true
    const fetchOrder = async () => {
      try {
        const response = await apiClient.get<IOrder, IBaseResponse<IOrder>>(
          PathApi.order(orderId),
        )
        if (active) setOrder(response?.data ?? null)
      } catch {
        // apiClient presents the shared API error dialog.
      }
    }

    void fetchOrder()
    return () => {
      active = false
    }
  }, [guard.allowed, orderId])

  useEffect(() => {
    if (
      order?.status !== OrderStatus.PENDING &&
      order?.status !== OrderStatus.PAID
    ) {
      return
    }

    const timer = window.setInterval(() => {
      void loadOrder()
    }, 1500)
    return () => window.clearInterval(timer)
  }, [loadOrder, order?.status])

  const completeMockPayment = async () => {
    if (
      !order ||
      order.status !== OrderStatus.PENDING ||
      !order.paymentReference
    ) {
      return
    }

    dispatch(showLoading())
    try {
      await apiClient.post(PathApi.momoCallback, {
        orderId: order.id,
        paid: 'true', // BE bind Dictionary<string,string>: boolean JSON bị từ chối (400)
        reference: order.paymentReference,
      })
      await loadOrder()
    } catch {
      // apiClient presents the shared API error dialog.
    } finally {
      dispatch(hideLoading())
    }
  }

  const voucherStatus = order?.voucherCode
    ? order.status === OrderStatus.CANCELLED
      ? trans(Lang.checkout.voucher_released)
      : order.status === OrderStatus.CONFIRMED ||
          order.status === OrderStatus.SHIPPING ||
          order.status === OrderStatus.DELIVERED
        ? trans(Lang.checkout.voucher_used)
        : trans(Lang.checkout.voucher_reserved)
    : null

  if (!guard.ready || !guard.allowed) return null

  return (
    <PageLayout title={trans(Lang.checkout.payment_result)}>
      {!order ? (
        <Typography>{trans(Lang.common.notification)}...</Typography>
      ) : (
        <Card sx={{ maxWidth: 720, mx: 'auto', p: 3 }}>
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="h6">{order.id}</Typography>
              <Chip label={order.status} />
            </Stack>
            <Typography>
              {trans(Lang.orders.total)}: {formatMoney(order.total)}
            </Typography>
            {order.voucherCode && voucherStatus && (
              <Alert severity="info">
                {voucherStatus} {order.voucherCode}
              </Alert>
            )}
            {order.status === OrderStatus.CANCELLED ? (
              <Alert severity="error">
                {trans(Lang.checkout.order_cancelled)}
              </Alert>
            ) : order.status === OrderStatus.PAID ||
              order.status === OrderStatus.CONFIRMED ||
              order.status === OrderStatus.SHIPPING ||
              order.status === OrderStatus.DELIVERED ? (
              <Alert severity="success">
                {trans(Lang.checkout.payment_complete)}
              </Alert>
            ) : order.paymentMethod === PaymentMethod.COD ? (
              <Alert severity="info">{trans(Lang.checkout.cod_pending)}</Alert>
            ) : (
              <Alert severity="info">
                {trans(Lang.checkout.payment_pending)}
              </Alert>
            )}
            {order.paymentUrl && (
              <Alert severity="info">
                <Stack spacing={1}>
                  <Typography>{trans(Lang.checkout.mock_payment)}</Typography>
                  <Typography
                    component="code"
                    sx={{ overflowWrap: 'anywhere' }}
                  >
                    {order.paymentUrl}
                  </Typography>
                </Stack>
              </Alert>
            )}
            {mockPaymentEnabled &&
              order.paymentMethod === PaymentMethod.MOMO &&
              order.status === OrderStatus.PENDING &&
              order.paymentReference && (
                <MuiButton variant="contained" onClick={completeMockPayment}>
                  {trans(Lang.checkout.complete_mock_payment)}
                </MuiButton>
              )}
            <Link href={`/orders/${order.id}`}>
              {trans(Lang.orders.detail)}
            </Link>
            <Link href="/checkout">
              {trans(Lang.checkout.back_to_checkout)}
            </Link>
          </Stack>
        </Card>
      )}
    </PageLayout>
  )
}
