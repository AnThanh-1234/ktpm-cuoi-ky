/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Chip, Typography } from '@mui/material'
import { Button } from '@/components/buttons'
import { Input } from '@/components/input'
import { Lang } from '@/i18n/lang'
import { resolveMediaUrl } from '@/shared/environment'
import { formatMoney, trans } from '@/shared/utils'
import { IBulkSkuDraft, IOptionGroupDraft, ISkuRow } from './_interface'
import { styles } from './_styles'
import { MAX_OPTION_GROUPS, MAX_VALUES_PER_GROUP } from './_variant-matrix'

interface ProductVariantsFieldProps {
  basePrice: string
  optionGroups: IOptionGroupDraft[]
  skuRows: ISkuRow[]
  bulk: IBulkSkuDraft
  uploadingVariantKey: string | null
  error?: string
  onAddGroup: () => void
  onRemoveGroup: (groupIndex: number) => void
  onGroupNameChange: (groupIndex: number, name: string) => void
  onPendingValueChange: (groupIndex: number, value: string) => void
  onAddOptionValues: (groupIndex: number) => void
  onRemoveOptionValue: (groupIndex: number, valueIndex: number) => void
  onBulkFieldChange: (field: keyof IBulkSkuDraft, value: string) => void
  onApplyBulkToAll: () => void
  onSkuCellChange: (
    key: string,
    field: 'price' | 'stock' | 'sku',
    value: string,
  ) => void
  onUploadVariantImage: (key: string, file: File | null) => Promise<void>
  onRemoveVariantImage: (key: string) => void
}

export function ProductVariantsField({
  basePrice,
  optionGroups,
  skuRows,
  bulk,
  uploadingVariantKey,
  error,
  onAddGroup,
  onRemoveGroup,
  onGroupNameChange,
  onPendingValueChange,
  onAddOptionValues,
  onRemoveOptionValue,
  onBulkFieldChange,
  onApplyBulkToAll,
  onSkuCellChange,
  onUploadVariantImage,
  onRemoveVariantImage,
}: ProductVariantsFieldProps) {
  return (
    <Box sx={styles.variantsSection}>
      <Box sx={styles.variantsHeader}>
        <Typography variant="t2">
          {trans(Lang.seller_products.f_variants)} ({optionGroups.length}/
          {MAX_OPTION_GROUPS})
        </Typography>
        <Button
          size="small"
          type="secondary"
          disabled={optionGroups.length >= MAX_OPTION_GROUPS}
          onClick={onAddGroup}
        >
          + {trans(Lang.seller_products.add_option_group)}
        </Button>
      </Box>
      <Typography variant="c4" sx={styles.uploadHint}>
        {trans(Lang.seller_products.variants_hint)}
      </Typography>
      {error && (
        <Typography variant="c4" sx={styles.uploadError}>
          {error}
        </Typography>
      )}

      {optionGroups.map((group, gi) => (
        <Box key={gi} sx={styles.variantCard} data-testid="option-group-card">
          <Box sx={styles.variantCardHead}>
            <Typography variant="t2">
              {trans(Lang.seller_products.option_group_title, [gi + 1])}
            </Typography>
            <Button
              size="small"
              type="danger"
              onClick={() => onRemoveGroup(gi)}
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
            onChange={(v) => onGroupNameChange(gi, v)}
          />

          <Box sx={styles.optionValueRow}>
            <Input
              name={`option-group-value-${gi}`}
              label={trans(Lang.seller_products.option_value_input)}
              isRequired={false}
              maxLength={100}
              value={group.pendingValue}
              onChange={(v) => onPendingValueChange(gi, v)}
            />
            <Button
              size="small"
              type="secondary"
              sx={styles.inlineInputButton}
              disabled={
                group.values.length >= MAX_VALUES_PER_GROUP ||
                !group.pendingValue.trim()
              }
              onClick={() => onAddOptionValues(gi)}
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
                  onDelete={() => onRemoveOptionValue(gi, vi)}
                />
              ))}
            </Box>
          )}
        </Box>
      ))}

      {skuRows.length > 0 && (
        <>
          <Typography variant="t2">
            {trans(Lang.seller_products.sku_table_title, [skuRows.length])}
          </Typography>

          <Box sx={styles.bulkBar}>
            <Input
              name="bulk-price"
              label={trans(Lang.seller_products.bulk_price)}
              isRequired={false}
              type="integer"
              maxLength={12}
              value={bulk.price}
              onChange={(v) => onBulkFieldChange('price', v)}
            />
            <Input
              name="bulk-stock"
              label={trans(Lang.seller_products.bulk_stock)}
              isRequired={false}
              type="integer"
              maxLength={6}
              value={bulk.stock}
              onChange={(v) => onBulkFieldChange('stock', v)}
            />
            <Input
              name="bulk-sku"
              label={trans(Lang.seller_products.bulk_sku)}
              isRequired={false}
              maxLength={32}
              value={bulk.sku}
              onChange={(v) => onBulkFieldChange('sku', v)}
            />
            <Button
              size="small"
              type="secondary"
              sx={styles.inlineInputButton}
              onClick={onApplyBulkToAll}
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
                  <th>{trans(Lang.seller_products.col_variant_image)}</th>
                  <th>{trans(Lang.seller_products.col_variant_price)}</th>
                  <th>{trans(Lang.seller_products.col_variant_stock)}</th>
                  <th>{trans(Lang.seller_products.col_variant_sku)}</th>
                </tr>
              </thead>
              <tbody>
                {skuRows.map((row, ri) => {
                  const inputId = `sku-image-input-${ri}`
                  const isUploadingThis = uploadingVariantKey === row.key
                  return (
                    <tr key={row.key} data-testid="sku-row">
                      <td>{row.label}</td>
                      <td>
                        <Box sx={styles.skuImageCell}>
                          <input
                            id={inputId}
                            name={`sku-image-${ri}`}
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => {
                              const file = e.target.files?.[0] ?? null
                              void onUploadVariantImage(row.key, file)
                              e.target.value = ''
                            }}
                          />
                          {row.cell.imageUrl ? (
                            <Box
                              sx={styles.skuImageThumb}
                              data-testid={`sku-image-preview-${ri}`}
                              onClick={() =>
                                document.getElementById(inputId)?.click()
                              }
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={
                                  resolveMediaUrl(row.cell.imageUrl) ??
                                  row.cell.imageUrl
                                }
                                alt={row.label}
                              />
                              <Box
                                component="button"
                                type="button"
                                aria-label={trans(
                                  Lang.seller_products.remove_image,
                                )}
                                sx={styles.skuImageRemoveBtn}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onRemoveVariantImage(row.key)
                                }}
                              >
                                ×
                              </Box>
                            </Box>
                          ) : (
                            <Box
                              component="button"
                              type="button"
                              disabled={Boolean(uploadingVariantKey)}
                              sx={styles.skuImageUploadBtn}
                              onClick={() =>
                                document.getElementById(inputId)?.click()
                              }
                            >
                              {isUploadingThis
                                ? '...'
                                : `+ ${trans(Lang.seller_products.upload_variant_image)}`}
                            </Box>
                          )}
                        </Box>
                      </td>
                      <td>
                        <Box
                          component="input"
                          type="number"
                          min={0}
                          name={`sku-price-${ri}`}
                          placeholder={
                            basePrice
                              ? trans(
                                  Lang.seller_products
                                    .price_inherit_placeholder,
                                  [formatMoney(Number(basePrice))],
                                )
                              : ''
                          }
                          value={row.cell.price}
                          onChange={(e) =>
                            onSkuCellChange(row.key, 'price', e.target.value)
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
                            onSkuCellChange(row.key, 'stock', e.target.value)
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
                            onSkuCellChange(row.key, 'sku', e.target.value)
                          }
                          sx={styles.skuInput}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </Box>
          </Box>
        </>
      )}
    </Box>
  )
}
