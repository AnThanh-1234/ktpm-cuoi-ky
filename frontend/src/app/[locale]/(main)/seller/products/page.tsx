/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import {
  Box,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material'
import { Button } from '@/components/buttons'
import { Input } from '@/components/input'
import { PageLayout } from '@/components/page-layout'
import { Select } from '@/components/select'
import DataTable, { IColumn } from '@/components/table'
import { Lang } from '@/i18n/lang'
import { IProduct } from '@/shared/interfaces/product.interface'
import { formatMoney, trans } from '@/shared/utils'
import { styles, useSellerProducts } from '.'

export default function SellerProducts() {
  const sp = useSellerProducts()

  // Wait for the session, then only render for Seller (others are sent to /403).
  if (!sp.guard.ready || !sp.guard.allowed) return null

  const columns: IColumn<IProduct>[] = [
    {
      title: trans(Lang.seller_products.col_name),
      field: 'name',
      align: 'left',
    },
    {
      title: trans(Lang.seller_products.col_category),
      render: (p) => p.categoryName ?? '-',
    },
    {
      title: trans(Lang.seller_products.col_price),
      render: (p) => formatMoney(p.price),
    },
    { title: trans(Lang.seller_products.col_stock), field: 'stock' },
    {
      title: trans(Lang.seller_products.col_status),
      render: (p) => (
        <Chip
          size="small"
          sx={styles.chip}
          color={p.isHidden ? 'warning' : 'success'}
          label={trans(
            p.isHidden
              ? Lang.seller_products.status_hidden
              : Lang.seller_products.status_visible,
          )}
        />
      ),
    },
    {
      title: trans(Lang.seller_products.col_action),
      render: (p) => (
        <Box sx={styles.actions}>
          <Button
            size="small"
            type="secondary"
            sx={styles.actionButton}
            onClick={() => sp.openEdit(p)}
          >
            {trans(Lang.seller_products.edit)}
          </Button>
          <Button
            size="small"
            type="danger"
            sx={styles.actionButton}
            onClick={() => sp.confirmRemove(p)}
          >
            {trans(Lang.seller_products.delete)}
          </Button>
        </Box>
      ),
    },
  ]

  return (
    <PageLayout
      title={trans(Lang.seller_products.name)}
      subTitle={trans(Lang.seller_products.subtitle)}
    >
      <Box sx={styles.container}>
        <Box sx={styles.filters}>
          <Input
            sx={styles.search}
            name="keyword"
            label={trans(Lang.seller_products.search)}
            maxLength={100}
            value={sp.keyword}
            onChange={sp.setKeyword}
          />
          {sp.data && (
            <Typography variant="c3" sx={styles.total}>
              {trans(Lang.catalog.total, [sp.data.totalItem])}
            </Typography>
          )}
          <Button sx={styles.createButton} onClick={sp.openCreate}>
            {trans(Lang.seller_products.create)}
          </Button>
        </Box>

        <DataTable<IProduct>
          columns={columns}
          data={sp.data}
          onPageChange={sp.setPage}
        />
      </Box>

      <Dialog open={sp.open} onClose={sp.close} fullWidth maxWidth="sm">
        <DialogTitle>
          {trans(
            sp.editing
              ? Lang.seller_products.form_edit
              : Lang.seller_products.form_create,
          )}
        </DialogTitle>
        <DialogContent>
          <Box sx={styles.form}>
            <Input
              name="name"
              label={trans(Lang.seller_products.f_name)}
              isRequired
              maxLength={200}
              value={sp.form.name}
              onChange={(v) => sp.setField('name', v)}
              msgError={sp.errors.name}
            />
            <Input
              name="description"
              label={trans(Lang.seller_products.f_description)}
              multiline
              rows={3}
              maxLength={2000}
              value={sp.form.description}
              onChange={(v) => sp.setField('description', v)}
              msgError={sp.errors.description}
            />
            <Input
              name="price"
              label={trans(Lang.seller_products.f_price)}
              isRequired
              type="integer"
              maxLength={12}
              value={sp.form.price}
              onChange={(v) => sp.setField('price', v)}
              msgError={sp.errors.price}
            />
            <Select
              label={trans(Lang.seller_products.f_category)}
              isRequired
              data={sp.categoryOptions}
              value={sp.category}
              onChange={sp.setCategory}
              msgError={sp.errors.categoryId}
            />
            <Input
              name="stock"
              label={trans(Lang.seller_products.f_stock)}
              type="integer"
              maxLength={6}
              value={sp.form.stock}
              onChange={(v) => sp.setField('stock', v)}
              msgError={sp.errors.stock}
            />
            <Input
              name="imageUrl"
              label={trans(Lang.seller_products.f_image)}
              maxLength={500}
              value={sp.form.imageUrl}
              onChange={(v) => sp.setField('imageUrl', v)}
              msgError={sp.errors.imageUrl}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={styles.formActions}>
          <Button type="secondary" onClick={sp.close}>
            {trans(Lang.common.cancel)}
          </Button>
          <Button onClick={sp.submit}>
            {trans(Lang.seller_products.save)}
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  )
}
