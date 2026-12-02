'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import {
  Box,
  Button as MuiButton,
  Card,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material'
import { PageLayout } from '@/components/page-layout'
import { Link } from '@/app/routes'
import { Lang } from '@/i18n/lang'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { OrderStatus, Role, TypeDialog } from '@/shared/shared.enum'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IOrder } from '@/shared/interfaces/order.interface'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import {
  hideLoading,
  showDialog,
  showLoading,
  showSnackBar,
} from '@/shared/shared.slice'
import { useLocale } from 'next-intl'

export default function OrderDetailPage() {
  const guard = useRequireRole([Role.CUSTOMER])
  const params = useParams<{ id: string }>()
  const orderId = params.id
  const locale = useLocale()
  const dispatch = useAppDispatch()
  const [order, setOrder] = useState<IOrder | null>(null)

  const loadOrder = async () => {
    try {
      const response = await apiClient.get<IOrder, IBaseResponse<IOrder>>(
        PathApi.order(orderId),
      )
      setOrder(response?.data ?? null)
    } catch {
      // apiClient presents the shared API error dialog.
    }
  }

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

  const cancelOrder = async () => {
    dispatch(showLoading())
    try {
      const response = await apiClient.post<unknown, IBaseResponse>(
        PathApi.orderCancel(orderId),
      )
      if (typeof response?.message === 'string') {
        dispatch(showSnackBar(response.message))
      }
      await loadOrder()
    } catch {
      // apiClient presents the shared API error dialog.
    } finally {
      dispatch(hideLoading())
    }
  }

  if (!guard.ready || !guard.allowed) return null

  return (
    <PageLayout title={trans(Lang.orders.detail)}>
      {!order ? (
        <Typography>{trans(Lang.common.notification)}...</Typography>
      ) : (
        <Card sx={{ maxWidth: 820, mx: 'auto', p: 3 }}>
          <Stack spacing={2}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="h6">{order.id}</Typography>
              <Chip label={order.status} />
            </Stack>
            <Typography>
              {trans(Lang.orders.created_at)}:{' '}
              {new Date(order.createdAt).toLocaleString(locale)}
            </Typography>
            <Typography>
              {trans(Lang.orders.address)}: {order.address}
            </Typography>
            {order.trackingId && (
              <Typography>
                {trans(Lang.orders.tracking_id)}: {order.trackingId}
              </Typography>
            )}
            <Divider />
            {order.items.map((item) => (
              <Stack
                key={`${item.productId}:${item.variantId ?? ''}`}
                direction="row"
                justifyContent="space-between"
              >
                <Typography>
                  {item.productName}
                  {item.variantLabel ? ` (${item.variantLabel})` : ''}
                  {' × '} {item.quantity}
                </Typography>
                <Typography>{item.lineTotal.toLocaleString()}</Typography>
              </Stack>
            ))}
            <Divider />
            <Typography>
              {trans(Lang.orders.subtotal)}: {order.subtotal.toLocaleString()}
            </Typography>
            <Typography>
              {trans(Lang.orders.shipping_fee)}:{' '}
              {order.shippingFee.toLocaleString()}
            </Typography>
            <Typography>
              {trans(Lang.orders.discount)}:{' '}
              {(order.itemsDiscount + order.shippingDiscount).toLocaleString()}
            </Typography>
            <Typography variant="h6" sx={{ color: '#ee4d2d', fontWeight: 700 }}>
              {trans(Lang.orders.total)}: {order.total.toLocaleString()} ₫
            </Typography>
            {order.status === OrderStatus.PENDING && (
              <MuiButton
                color="error"
                variant="outlined"
                onClick={() =>
                  dispatch(
                    showDialog({
                      type: TypeDialog.CONFIRM,
                      description: trans(Lang.orders.cancel_confirm),
                      textLeft: trans(Lang.orders.cancel),
                      textRight: trans(Lang.common.cancel),
                      onLeft: cancelOrder,
                    }),
                  )
                }
              >
                {trans(Lang.orders.cancel)}
              </MuiButton>
            )}
            <Box>
              <Link href="/orders">{trans(Lang.orders.back_to_list)}</Link>
            </Box>
          </Stack>
        </Card>
      )}
    </PageLayout>
  )
}
