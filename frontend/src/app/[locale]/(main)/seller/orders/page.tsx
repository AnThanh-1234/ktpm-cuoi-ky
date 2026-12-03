/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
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
import { Button } from '@/components/buttons'
import { PageLayout } from '@/components/page-layout'
import DataTable, { IColumn } from '@/components/table'
import { Lang } from '@/i18n/lang'
import { ISellerOrder } from '@/shared/interfaces/order.interface'
import { OrderStatus, PaymentMethod } from '@/shared/shared.enum'
import { formatDateTime, formatMoney, trans } from '@/shared/utils'
import {
  STATUS_LABEL,
  getNextSellerAction,
  isAwaitingOnlinePayment,
  styles,
  useSellerOrders,
} from '.'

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
    ? trans(Lang.seller_orders.payment_cod)
    : trans(Lang.seller_orders.payment_momo)
}

export default function SellerOrders() {
  const so = useSellerOrders()

  // Wait for the session, then only render for Seller (others are sent to /403).
  if (!so.guard.ready || !so.guard.allowed) return null

  const renderStatus = (status: OrderStatus) => (
    <Chip
      size="small"
      sx={styles.chip}
      color={STATUS_COLOR[status] ?? 'default'}
      label={trans(STATUS_LABEL[status] ?? status)}
    />
  )

  const columns: IColumn<ISellerOrder>[] = [
    {
      title: trans(Lang.seller_orders.col_order),
      align: 'left',
      render: (o) => (
        <Box sx={styles.orderIdCell}>
          <Typography variant="c2" sx={styles.orderId}>
            #{o.id.slice(0, 8)}
          </Typography>
          {o.trackingId && (
            <Typography
              variant="c4"
              sx={styles.trackingSub}
              title={o.trackingId}
            >
              {o.trackingId}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      title: trans(Lang.seller_orders.col_created),
      render: (o) => formatDateTime(o.createdAt, so.locale),
    },
    {
      title: trans(Lang.seller_orders.col_items),
      align: 'left',
      render: (o) => {
        const first = o.items[0]
        const extra = o.items.length - 1
        return (
          <Box sx={styles.itemsCell}>
            {first && (
              <Typography variant="c2">
                {first.productName} × {first.quantity}
              </Typography>
            )}
            {extra > 0 && (
              <Typography variant="c4" sx={styles.muted}>
                {trans(Lang.seller_orders.more_items, [extra])}
              </Typography>
            )}
          </Box>
        )
      },
    },
    {
      title: trans(Lang.seller_orders.col_payment),
      render: (o) => formatPaymentMethod(o.paymentMethod),
    },
    {
      title: trans(Lang.seller_orders.col_subtotal),
      render: (o) => formatMoney(o.sellerSubtotal),
    },
    {
      title: trans(Lang.seller_orders.col_status),
      render: (o) => renderStatus(o.status),
    },
    {
      title: trans(Lang.seller_orders.col_action),
      render: (o) => {
        const nextAction = getNextSellerAction(o)
        return (
          <Box sx={styles.actions}>
            <Button
              size="small"
              type="secondary"
              sx={styles.actionButton}
              onClick={() => so.openDetail(o)}
            >
              {trans(Lang.seller_orders.view_detail)}
            </Button>
            {nextAction ? (
              <Button
                size="small"
                sx={styles.actionButton}
                onClick={() => so.confirmTransition(o, nextAction)}
              >
                {trans(nextAction.labelKey)}
              </Button>
            ) : isAwaitingOnlinePayment(o) ? (
              <Typography variant="c4" sx={styles.muted}>
                {trans(Lang.seller_orders.awaiting_payment)}
              </Typography>
            ) : null}
          </Box>
        )
      },
    },
  ]

  const selectedAction = so.selected ? getNextSellerAction(so.selected) : null

  return (
    <PageLayout
      title={trans(Lang.seller_orders.name)}
      subTitle={trans(Lang.seller_orders.subtitle)}
    >
      <Box sx={styles.container}>
        {so.data && (
          <Box sx={styles.headerRow}>
            <Typography variant="c3" sx={styles.total}>
              {trans(Lang.seller_orders.total, [so.data.totalItem])}
            </Typography>
          </Box>
        )}

        <DataTable<ISellerOrder>
          columns={columns}
          data={so.data}
          onPageChange={so.setPage}
        />
      </Box>

      <Dialog
        open={Boolean(so.selected)}
        onClose={so.closeDetail}
        fullWidth
        maxWidth="md"
      >
        {so.selected && (
          <>
            <DialogTitle>
              {trans(Lang.seller_orders.detail_title, [
                so.selected.id.slice(0, 8),
              ])}
            </DialogTitle>
            <DialogContent>
              <Box sx={styles.detailBody} data-testid="seller-order-detail">
                <Box sx={styles.metaGrid}>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.seller_orders.col_status)}
                    </Typography>
                    <Box>{renderStatus(so.selected.status)}</Box>
                  </Box>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.seller_orders.col_created)}
                    </Typography>
                    <Typography variant="c2">
                      {formatDateTime(so.selected.createdAt, so.locale)}
                    </Typography>
                  </Box>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.seller_orders.payment_method)}
                    </Typography>
                    <Typography variant="c2">
                      {formatPaymentMethod(so.selected.paymentMethod)}
                    </Typography>
                  </Box>
                  <Box sx={styles.metaItem}>
                    <Typography variant="c4" sx={styles.muted}>
                      {trans(Lang.seller_orders.address)}
                    </Typography>
                    <Typography variant="c2">{so.selected.address}</Typography>
                  </Box>
                  {so.selected.trackingId && (
                    <Box sx={styles.metaItem}>
                      <Typography variant="c4" sx={styles.muted}>
                        {trans(Lang.orders.tracking_id)}
                      </Typography>
                      <Typography variant="c2" sx={styles.trackingId}>
                        {so.selected.trackingId}
                      </Typography>
                    </Box>
                  )}
                </Box>

                <Divider />

                <Typography variant="t2">
                  {trans(Lang.seller_orders.items_title)}
                </Typography>

                <Box component="table" sx={styles.itemsTable}>
                  <thead>
                    <tr>
                      <th>{trans(Lang.seller_orders.item_product)}</th>
                      <th>{trans(Lang.seller_orders.item_unit_price)}</th>
                      <th>{trans(Lang.seller_orders.item_qty)}</th>
                      <th>{trans(Lang.seller_orders.item_total)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {so.selected.items.map((item) => (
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

                <Box sx={styles.subtotalRow}>
                  <Typography variant="t2">
                    {trans(Lang.seller_orders.shop_subtotal)}
                  </Typography>
                  <Typography sx={styles.subtotalAmount}>
                    {formatMoney(so.selected.sellerSubtotal)}
                  </Typography>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions sx={styles.dialogActions}>
              <Button type="secondary" onClick={so.closeDetail}>
                {trans(Lang.seller_orders.close)}
              </Button>
              {selectedAction && (
                <Button
                  onClick={() =>
                    so.confirmTransition(so.selected!, selectedAction)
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
