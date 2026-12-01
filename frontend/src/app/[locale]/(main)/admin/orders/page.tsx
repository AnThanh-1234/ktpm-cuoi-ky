'use client'

import {
  Box,
  Chip,
  ChipProps,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Typography,
} from '@mui/material'
import { useLocale } from 'next-intl'
import { Button } from '@/components/buttons'
import { PageLayout } from '@/components/page-layout'
import DataTable, { IColumn } from '@/components/table'
import { Lang } from '@/i18n/lang'
import { IOrder } from '@/shared/interfaces/order.interface'
import { OrderStatus, PaymentMethod } from '@/shared/shared.enum'
import { formatDateTime, formatMoney, trans } from '@/shared/utils'
import { getNextAdminAction, STATUS_LABEL, styles, useAdminOrders } from '.'

const STATUS_COLOR: Record<OrderStatus, ChipProps['color']> = {
  [OrderStatus.PENDING]: 'warning',
  [OrderStatus.PAID]: 'info',
  [OrderStatus.CONFIRMED]: 'primary',
  [OrderStatus.SHIPPING]: 'secondary',
  [OrderStatus.DELIVERED]: 'success',
  [OrderStatus.CANCELLED]: 'error',
}

function formatPaymentMethod(method: string): string {
  return method.toLowerCase() === PaymentMethod.COD
    ? trans(Lang.admin_orders.payment_cod)
    : trans(Lang.admin_orders.payment_momo)
}

export default function AdminOrders() {
  const locale = useLocale()
  const admin = useAdminOrders()

  if (!admin.guard.ready || !admin.guard.allowed) return null

  const renderStatus = (status: OrderStatus) => (
    <Chip
      size="small"
      sx={styles.chip}
      color={STATUS_COLOR[status] ?? 'default'}
      label={trans(STATUS_LABEL[status] ?? status)}
    />
  )

  const columns: IColumn<IOrder>[] = [
    {
      title: trans(Lang.admin_orders.col_order),
      align: 'left',
      render: (order) => (
        <Typography variant="c2" sx={styles.orderId}>
          #{order.id.slice(0, 8)}
        </Typography>
      ),
    },
    {
      title: trans(Lang.admin_orders.col_customer),
      render: (order) => order.customerId.slice(0, 8),
    },
    {
      title: trans(Lang.admin_orders.col_created),
      render: (order) => formatDateTime(order.createdAt, locale),
    },
    {
      title: trans(Lang.admin_orders.col_payment),
      render: (order) => formatPaymentMethod(order.paymentMethod),
    },
    {
      title: trans(Lang.admin_orders.col_total),
      render: (order) => formatMoney(order.total),
    },
    {
      title: trans(Lang.admin_orders.col_status),
      render: (order) => renderStatus(order.status),
    },
    {
      title: trans(Lang.admin_orders.col_action),
      render: (order) => {
        const action = getNextAdminAction(order)
        return (
          <Box sx={styles.actions}>
            <Button
              size="small"
              type="secondary"
              onClick={() => admin.openDetail(order)}
            >
              {trans(Lang.admin_orders.details)}
            </Button>
            {action ? (
              <Button
                size="small"
                onClick={() => admin.confirmTransition(order, action)}
              >
                {trans(action.labelKey)}
              </Button>
            ) : order.status === OrderStatus.PENDING ? (
              <Typography variant="c4" sx={styles.muted}>
                {trans(Lang.admin_orders.awaiting_payment)}
              </Typography>
            ) : null}
          </Box>
        )
      },
    },
  ]

  const selectedAction = admin.selected
    ? getNextAdminAction(admin.selected)
    : null

  return (
    <PageLayout
      title={trans(Lang.admin_orders.name)}
      subTitle={trans(Lang.admin_orders.subtitle)}
    >
      <Box sx={styles.container}>
        {admin.data && (
          <Typography variant="c3" sx={styles.total}>
            {trans(Lang.admin_orders.total, [admin.data.totalItem])}
          </Typography>
        )}
        <DataTable<IOrder>
          columns={columns}
          data={admin.data}
          onPageChange={admin.setPage}
        />
      </Box>

      <Dialog
        open={Boolean(admin.selected)}
        onClose={admin.closeDetail}
        fullWidth
        maxWidth="md"
      >
        {admin.selected && (
          <>
            <DialogTitle>
              {trans(Lang.admin_orders.detail_title, [
                admin.selected.id.slice(0, 8),
              ])}
            </DialogTitle>
            <DialogContent>
              <Box sx={styles.detailBody}>
                <Box sx={styles.metaGrid}>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.admin_orders.col_status)}
                    </Typography>
                    {renderStatus(admin.selected.status)}
                  </Box>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.admin_orders.col_created)}
                    </Typography>
                    <Typography variant="c2">
                      {formatDateTime(admin.selected.createdAt, locale)}
                    </Typography>
                  </Box>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.admin_orders.col_customer)}
                    </Typography>
                    <Typography variant="c2">
                      {admin.selected.customerId}
                    </Typography>
                  </Box>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.admin_orders.address)}
                    </Typography>
                    <Typography variant="c2">
                      {admin.selected.address}
                    </Typography>
                  </Box>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.admin_orders.col_payment)}
                    </Typography>
                    <Typography variant="c2">
                      {formatPaymentMethod(admin.selected.paymentMethod)}
                    </Typography>
                  </Box>
                  {admin.selected.trackingId && (
                    <Box sx={styles.metaItem}>
                      <Typography variant="c4" sx={styles.muted}>
                        {trans(Lang.admin_orders.tracking)}
                      </Typography>
                      <Typography variant="c2">
                        {admin.selected.trackingId}
                      </Typography>
                    </Box>
                  )}
                </Box>

                <Divider />
                <Typography variant="t2">
                  {trans(Lang.admin_orders.items)}
                </Typography>
                <Box component="table" sx={styles.itemsTable}>
                  <thead>
                    <tr>
                      <th>{trans(Lang.admin_orders.item_product)}</th>
                      <th>{trans(Lang.admin_orders.item_unit_price)}</th>
                      <th>{trans(Lang.admin_orders.item_qty)}</th>
                      <th>{trans(Lang.admin_orders.item_total)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admin.selected.items.map((item) => (
                      <tr key={`${item.productId}-${item.variantId ?? 'base'}`}>
                        <td>
                          <Typography variant="c2" sx={styles.itemName}>
                            {item.productName}
                          </Typography>
                          {item.variantLabel && (
                            <Typography variant="c4" sx={styles.itemVariant}>
                              {item.variantLabel}
                            </Typography>
                          )}
                        </td>
                        <td>{formatMoney(item.unitPrice)}</td>
                        <td>{item.quantity}</td>
                        <td>{formatMoney(item.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Box>
                <Box sx={styles.totalRow}>
                  <Typography variant="t2">
                    {trans(Lang.admin_orders.col_total)}
                  </Typography>
                  <Typography variant="h6" sx={styles.totalAmount}>
                    {formatMoney(admin.selected.total)}
                  </Typography>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions sx={styles.dialogActions}>
              <Button type="secondary" onClick={admin.closeDetail}>
                {trans(Lang.admin_orders.close)}
              </Button>
              {selectedAction && (
                <Button
                  onClick={() =>
                    admin.confirmTransition(admin.selected!, selectedAction)
                  }
                >
                  {trans(selectedAction.labelKey)}
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </PageLayout>
  )
}
