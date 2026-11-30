'use client'

import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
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
import { Role } from '@/shared/shared.enum'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IOrder } from '@/shared/interfaces/order.interface'
import { trans } from '@/shared/utils'
import { useLocale } from 'next-intl'

interface IOrderPage {
  data: IOrder[]
}

export default function OrdersPage() {
  const guard = useRequireRole([Role.CUSTOMER])
  const locale = useLocale()
  const [orders, setOrders] = useState<IOrder[] | null>(null)

  useEffect(() => {
    if (!guard.allowed) return
    const load = async () => {
      try {
        const response = await apiClient.get<
          IOrderPage,
          IBaseResponse<IOrderPage>
        >(PathApi.orders, { params: { page: 1, take: 50 } })
        setOrders(response?.data?.data ?? [])
      } catch {
        // apiClient presents the shared API error dialog.
      }
    }
    void load()
  }, [guard.allowed])

  if (!guard.ready || !guard.allowed) return null

  return (
    <PageLayout
      title={trans(Lang.orders.name)}
      subTitle={trans(Lang.orders.subtitle)}
    >
      <Stack spacing={2} sx={{ maxWidth: 900, mx: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <MuiButton component={Link} href="/checkout" variant="contained">
            {trans(Lang.checkout.name)}
          </MuiButton>
        </Box>
        {orders === null ? (
          <Typography>{trans(Lang.common.notification)}...</Typography>
        ) : orders.length === 0 ? (
          <Alert severity="info">{trans(Lang.orders.empty)}</Alert>
        ) : (
          orders.map((order) => (
            <Card key={order.id} sx={{ p: 2 }}>
              <Stack
                direction="row"
                spacing={2}
                justifyContent="space-between"
                alignItems="center"
              >
                <Box>
                  <Typography variant="h6">
                    {trans(Lang.orders.detail)} · {order.id.slice(0, 8)}
                  </Typography>
                  <Typography variant="body2">
                    {new Date(order.createdAt).toLocaleString(locale)}
                  </Typography>
                  <Typography>
                    {order.total.toLocaleString()} ·{' '}
                    {order.paymentMethod.toUpperCase()}
                  </Typography>
                </Box>
                <Chip label={order.status} />
                <MuiButton component={Link} href={PathApi.order(order.id)}>
                  {trans(Lang.orders.view_detail)}
                </MuiButton>
              </Stack>
            </Card>
          ))
        )}
      </Stack>
    </PageLayout>
  )
}
