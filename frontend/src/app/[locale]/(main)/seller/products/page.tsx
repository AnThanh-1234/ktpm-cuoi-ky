/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useRef } from 'react'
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
import { resolveMediaUrl } from '@/shared/environment'
import { IProduct } from '@/shared/interfaces/product.interface'
import { formatMoney, trans } from '@/shared/utils'
import { styles, useSellerProducts } from '.'

export default function SellerProducts() {
  const sp = useSellerProducts()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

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
            type="danger"
            sx={styles.actionButton}
            onClick={(e) => {
              e.stopPropagation()
              sp.confirmRemove(p)
            }}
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
          onRowClick={sp.openEdit}
        />
      </Box>

      <Dialog open={sp.open} onClose={sp.close} fullWidth maxWidth="md">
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
              isRequired
              multiline
              rows={3}
              maxLength={2000}
              value={sp.form.description}
              onChange={(v) => sp.setField('description', v)}
              msgError={sp.errors.description}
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
              name="price"
              label={trans(Lang.seller_products.f_price)}
              isRequired
              type="integer"
              maxLength={12}
              value={sp.form.price}
              onChange={(v) => sp.setField('price', v)}
              msgError={sp.errors.price}
            />
            {sp.form.optionGroups.length === 0 ? (
              <Input
                name="stock"
                label={trans(Lang.seller_products.f_stock)}
                type="integer"
                maxLength={6}
                value={sp.form.stock}
                onChange={(v) => sp.setField('stock', v)}
                msgError={sp.errors.stock}
              />
            ) : (
              <Typography variant="c4" sx={styles.uploadHint}>
                {trans(Lang.seller_products.variants_auto_hint)}
              </Typography>
            )}

            <Box sx={styles.variantsSection}>
              <Box sx={styles.variantsHeader}>
                <Typography variant="t2">
                  {trans(Lang.seller_products.f_variants)} (
                  {sp.form.optionGroups.length}/2)
                </Typography>
                <Button
                  size="small"
                  type="secondary"
                  disabled={sp.form.optionGroups.length >= 2}
                  onClick={sp.addOptionGroup}
                >
                  + {trans(Lang.seller_products.add_option_group)}
                </Button>
              </Box>
              <Typography variant="c4" sx={styles.uploadHint}>
                {trans(Lang.seller_products.variants_hint)}
              </Typography>
              {sp.errors.variants && (
                <Typography variant="c4" sx={styles.uploadError}>
                  {sp.errors.variants}
                </Typography>
              )}

              {sp.form.optionGroups.map((group, gi) => (
                <Box
                  key={gi}
                  sx={styles.variantCard}
                  data-testid="option-group-card"
                >
                  <Box sx={styles.variantCardHead}>
                    <Typography variant="t2">
                      {trans(Lang.seller_products.option_group_title, [gi + 1])}
                    </Typography>
                    <Button
                      size="small"
                      type="danger"
                      onClick={() => sp.removeOptionGroup(gi)}
                    >
                      {trans(Lang.seller_products.remove_option_group)}
                    </Button>
                  </Box>

                  <Input
                    name={`option-group-name-${gi}`}
                    label={trans(Lang.seller_products.option_group_name)}
                    isRequired
                    maxLength={50}
                    value={group.name}
                    onChange={(v) => sp.setOptionGroupName(gi, v)}
                  />

                  <Box sx={styles.optionValueRow}>
                    <Input
                      name={`option-group-value-${gi}`}
                      label={trans(Lang.seller_products.option_value_input)}
                      maxLength={100}
                      value={group.pendingValue}
                      onChange={(v) => sp.setOptionPendingValue(gi, v)}
                    />
                    <Button
                      size="small"
                      type="secondary"
                      disabled={
                        group.values.length >= 10 || !group.pendingValue.trim()
                      }
                      onClick={() => sp.addOptionValues(gi)}
                    >
                      {trans(Lang.seller_products.add_option_value)}
                    </Button>
                  </Box>

                  {group.values.length > 0 && (
                    <Box sx={styles.valueChips}>
                      {group.values.map((val, vi) => (
                        <Chip
                          key={val}
                          size="small"
                          label={val}
                          data-testid={`option-chip-${gi}`}
                          onDelete={() => sp.removeOptionValue(gi, vi)}
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              ))}

              {sp.skuRows.length > 0 && (
                <>
                  <Typography variant="t2">
                    {trans(Lang.seller_products.sku_table_title, [
                      sp.skuRows.length,
                    ])}
                  </Typography>

                  <Box sx={styles.bulkBar}>
                    <Input
                      name="bulk-price"
                      label={trans(Lang.seller_products.bulk_price)}
                      type="integer"
                      maxLength={12}
                      value={sp.bulk.price}
                      onChange={(v) => sp.setBulkField('price', v)}
                    />
                    <Input
                      name="bulk-stock"
                      label={trans(Lang.seller_products.bulk_stock)}
                      type="integer"
                      maxLength={6}
                      value={sp.bulk.stock}
                      onChange={(v) => sp.setBulkField('stock', v)}
                    />
                    <Input
                      name="bulk-sku"
                      label={trans(Lang.seller_products.bulk_sku)}
                      maxLength={32}
                      value={sp.bulk.sku}
                      onChange={(v) => sp.setBulkField('sku', v)}
                    />
                    <Button
                      size="small"
                      type="secondary"
                      onClick={sp.applyBulkToAll}
                    >
                      {trans(Lang.seller_products.apply_all)}
                    </Button>
                  </Box>

                  <Box sx={styles.skuTableWrap}>
                    <Box
                      component="table"
                      sx={styles.skuTable}
                      data-testid="sku-matrix-table"
                    >
                      <thead>
                        <tr>
                          <th>{trans(Lang.seller_products.col_variant)}</th>
                          <th>
                            {trans(Lang.seller_products.col_variant_price)}
                          </th>
                          <th>
                            {trans(Lang.seller_products.col_variant_stock)}
                          </th>
                          <th>{trans(Lang.seller_products.col_variant_sku)}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sp.skuRows.map((row, ri) => (
                          <tr key={row.key} data-testid="sku-row">
                            <td>{row.label}</td>
                            <td>
                              <Box
                                component="input"
                                type="number"
                                min={0}
                                name={`sku-price-${ri}`}
                                placeholder={
                                  sp.form.price
                                    ? trans(
                                        Lang.seller_products
                                          .price_inherit_placeholder,
                                        [formatMoney(Number(sp.form.price))],
                                      )
                                    : ''
                                }
                                value={row.cell.price}
                                onChange={(e) =>
                                  sp.setSkuCell(
                                    row.key,
                                    'price',
                                    e.target.value,
                                  )
                                }
                                sx={styles.skuInput}
                              />
                            </td>
                            <td>
                              <Box
                                component="input"
                                type="number"
                                min={0}
                                name={`sku-stock-${ri}`}
                                value={row.cell.stock}
                                onChange={(e) =>
                                  sp.setSkuCell(
                                    row.key,
                                    'stock',
                                    e.target.value,
                                  )
                                }
                                sx={styles.skuInput}
                              />
                            </td>
                            <td>
                              <Box
                                component="input"
                                type="text"
                                maxLength={64}
                                name={`sku-code-${ri}`}
                                value={row.cell.sku}
                                onChange={(e) =>
                                  sp.setSkuCell(row.key, 'sku', e.target.value)
                                }
                                sx={styles.skuInput}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Box>
                  </Box>
                </>
              )}
            </Box>
            <Box sx={styles.uploadSection}>
              <Typography variant="c2">
                {trans(Lang.seller_products.f_images)}
              </Typography>
              <Box sx={styles.uploadRow}>
                <input
                  ref={fileInputRef}
                  type="file"
                  name="images"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => {
                    void sp.uploadImages(e.target.files)
                    e.target.value = ''
                  }}
                />
                <Button
                  size="small"
                  type="secondary"
                  disabled={sp.uploading || sp.form.imageUrls.length >= 10}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {trans(
                    sp.uploading
                      ? Lang.seller_products.uploading
                      : Lang.seller_products.upload_images,
                  )}
                </Button>
                <Typography variant="c4" sx={styles.uploadHint}>
                  {trans(Lang.seller_products.upload_hint)}
                </Typography>
              </Box>
              {sp.errors.imageUrls && (
                <Typography variant="c4" sx={styles.uploadError}>
                  {sp.errors.imageUrls}
                </Typography>
              )}
              {sp.form.imageUrls.length > 0 && (
                <Box
                  sx={styles.previewGrid}
                  data-testid="product-image-previews"
                >
                  {sp.form.imageUrls.map((url, idx) => (
                    <Box
                      key={url}
                      sx={[
                        styles.previewItem,
                        idx === 0 && styles.previewItemPrimary,
                      ]}
                      title={
                        idx === 0
                          ? trans(Lang.seller_products.primary_badge)
                          : trans(Lang.seller_products.set_primary)
                      }
                      onClick={() => sp.setPrimaryImage(url)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveMediaUrl(url) ?? url}
                        alt={`${sp.form.name || 'product'}-${idx + 1}`}
                      />
                      {idx === 0 && (
                        <Box sx={styles.primaryTag}>
                          {trans(Lang.seller_products.primary_badge)}
                        </Box>
                      )}
                      <Box
                        component="button"
                        type="button"
                        aria-label={trans(Lang.seller_products.remove_image)}
                        sx={styles.removeImageBtn}
                        onClick={(e) => {
                          e.stopPropagation()
                          sp.removeImage(url)
                        }}
                      >
                        ×
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={styles.formActions}>
          <Button type="secondary" onClick={sp.close}>
            {trans(Lang.common.cancel)}
          </Button>
          <Button disabled={sp.uploading} onClick={sp.submit}>
            {trans(Lang.seller_products.save)}
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  )
}
