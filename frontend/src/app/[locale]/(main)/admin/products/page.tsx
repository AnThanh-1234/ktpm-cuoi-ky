'use client'

import { Box, Chip, Typography } from '@mui/material'
import { Button } from '@/components/buttons'
import { PageLayout } from '@/components/page-layout'
import DataTable, { IColumn } from '@/components/table'
import { Lang } from '@/i18n/lang'
import { IProduct } from '@/shared/interfaces/product.interface'
import { formatMoney, trans } from '@/shared/utils'
import { useAdminProducts, styles } from '.'
import { Input } from '@/components/input'

export default function AdminProducts() {
  const admin = useAdminProducts()

  if (!admin.guard.ready || !admin.guard.allowed) return null

  const columns: IColumn<IProduct>[] = [
    {
      title: trans(Lang.admin_products.col_name),
      field: 'name',
      align: 'left',
    },
    {
      title: trans(Lang.admin_products.col_seller),
      render: (product) => product.sellerId.slice(0, 8),
    },
    {
      title: trans(Lang.admin_products.col_category),
      render: (product) => product.categoryName ?? '—',
      align: 'left',
    },
    {
      title: trans(Lang.admin_products.col_price),
      render: (product) => formatMoney(product.price),
    },
    { title: trans(Lang.admin_products.col_stock), field: 'stock' },
    {
      title: trans(Lang.admin_products.col_status),
      render: (product) => (
        <Chip
          size="small"
          sx={styles.statusChip}
          color={product.isHidden ? 'default' : 'success'}
          label={trans(
            product.isHidden
              ? Lang.admin_products.status_hidden
              : Lang.admin_products.status_visible,
          )}
        />
      ),
    },
    {
      title: trans(Lang.admin_products.col_action),
      render: (product) => (
        <Box sx={styles.actions}>
          <Button
            size="small"
            type="secondary"
            sx={styles.actionButton}
            onClick={() =>
              admin.confirmAction(product, product.isHidden ? 'unhide' : 'hide')
            }
          >
            {trans(
              product.isHidden
                ? Lang.admin_products.unhide
                : Lang.admin_products.hide,
            )}
          </Button>
          <Button
            size="small"
            type="danger"
            sx={styles.actionButton}
            onClick={() => admin.confirmAction(product, 'delete')}
          >
            {trans(Lang.admin_products.delete)}
          </Button>
        </Box>
      ),
    },
  ]

  return (
    <PageLayout
      title={trans(Lang.admin_products.name)}
      subTitle={trans(Lang.admin_products.subtitle)}
    >
      <Box sx={styles.container}>
        <Box sx={styles.filters}>
          <Box sx={styles.search}>
            <Input
              name="keyword"
              isRequired={false}
              label={trans(Lang.admin_products.search)}
              maxLength={100}
              value={admin.keyword}
              onChange={admin.setKeyword}
            />
          </Box>
          {admin.data && (
            <Typography variant="c3" sx={styles.total}>
              {trans(Lang.admin_products.total, [admin.data.totalItem])}
            </Typography>
          )}
        </Box>
        <DataTable<IProduct>
          columns={columns}
          data={admin.data}
          onPageChange={admin.setPage}
        />
      </Box>
    </PageLayout>
  )
}
