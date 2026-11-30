/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useState } from 'react'
import { Box, Chip, Typography } from '@mui/material'
import { Link, routes } from '@/app/routes'
import { Button } from '@/components/buttons'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import { REDIRECT } from '@/shared/constants'
import { resolveMediaUrl } from '@/shared/environment'
import { IProductVariant } from '@/shared/interfaces/product.interface'
import { Role } from '@/shared/shared.enum'
import { showSnackBar } from '@/shared/shared.slice'
import { formatMoney, trans } from '@/shared/utils'
import { pushScreen } from '@/shared/utils.router'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { styles, useProductDetail } from '.'

function formatVariantLabel(v: IProductVariant): string {
  return Object.entries(v.attributes)
    .map(([k, val]) => `${k}: ${val}`)
    .join(' · ')
}

function extractOptionGroups(
  variants: IProductVariant[],
): { name: string; values: string[] }[] {
  const order: string[] = []
  const map = new Map<string, string[]>()
  for (const v of variants) {
    for (const [k, val] of Object.entries(v.attributes ?? {})) {
      if (!map.has(k)) {
        order.push(k)
        map.set(k, [])
      }
      const list = map.get(k)!
      if (!list.includes(val)) list.push(val)
    }
  }
  return order.map((name) => ({ name, values: map.get(name)! }))
}

export default function ProductDetail() {
  const { product, loading, notFound } = useProductDetail()
  const dispatch = useAppDispatch()
  const { isLogged, userInfo } = useAppSelector((s) => s.shared)

  const [selectedIndex, setSelectedIndex] = useState(0)
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({})
  const [variantError, setVariantError] = useState(false)
  const [quantity, setQuantity] = useState(1)

  const images =
    product?.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : product?.imageUrl
        ? [product.imageUrl]
        : []
  const activeImage = resolveMediaUrl(images[selectedIndex] ?? images[0])

  const variants = product?.variants ?? []
  const optionGroups = extractOptionGroups(variants)
  const hasVariants = variants.length > 0 && optionGroups.length > 0
  const allSelected =
    hasVariants && optionGroups.every((g) => Boolean(selectedAttrs[g.name]))

  const selectedVariant = allSelected
    ? (variants.find((v) =>
        optionGroups.every(
          (g) => (v.attributes ?? {})[g.name] === selectedAttrs[g.name],
        ),
      ) ?? null)
    : null

  const priceDisplay = (() => {
    if (!product) return ''
    if (selectedVariant) return formatMoney(selectedVariant.price)
    if (hasVariants) {
      const prices = variants.map((v) => v.price)
      const min = Math.min(...prices)
      const max = Math.max(...prices)
      return min === max
        ? formatMoney(min)
        : `${formatMoney(min)} – ${formatMoney(max)}`
    }
    return formatMoney(product.price)
  })()

  const activeStock = (() => {
    if (!product) return 0
    if (allSelected) return selectedVariant?.stock ?? 0
    if (hasVariants) return variants.reduce((sum, v) => sum + v.stock, 0)
    return product.stock
  })()

  const isOutOfStock = activeStock <= 0
  const safeQty = Math.max(1, Math.min(quantity, Math.max(1, activeStock)))

  const isValueOutOfStock = (groupName: string, value: string): boolean => {
    const matching = variants.filter((v) => {
      const attrs = v.attributes ?? {}
      if (attrs[groupName] !== value) return false
      return Object.entries(selectedAttrs).every(
        ([k, sel]) => k === groupName || attrs[k] === sel,
      )
    })
    return matching.length === 0 || matching.every((v) => v.stock <= 0)
  }

  const handleSelectAttr = (groupName: string, value: string) => {
    const next = { ...selectedAttrs, [groupName]: value }
    setSelectedAttrs(next)
    setVariantError(false)
    const matched = variants.find((v) =>
      optionGroups.every((g) => (v.attributes ?? {})[g.name] === next[g.name]),
    )
    if (matched) {
      setQuantity((prev) =>
        Math.max(1, Math.min(prev, Math.max(1, matched.stock))),
      )
    }
  }

  const handlePurchase = (mode: 'cart' | 'buy') => {
    if (!product || isOutOfStock) return
    if (hasVariants && !selectedVariant) {
      setVariantError(true)
      return
    }
    if (!isLogged || !userInfo) {
      pushScreen(
        `${routes.login.path}?${REDIRECT}=${encodeURIComponent(`/products/${product.id}`)}`,
      )
      return
    }
    if (userInfo.role !== Role.CUSTOMER) {
      dispatch(showSnackBar(trans(Lang.catalog.only_customer_buy)))
      return
    }
    if (mode === 'buy') {
      pushScreen(routes.checkout.path)
      return
    }
    const label = selectedVariant
      ? `${product.name} (${formatVariantLabel(selectedVariant)})`
      : product.name
    dispatch(showSnackBar(trans(Lang.catalog.added_to_cart, [label, safeQty])))
  }

  return (
    <PageLayout isLoading={loading} title={product?.name ?? ''}>
      <Box sx={styles.container}>
        <Typography
          component={Link}
          href="/"
          variant="c2"
          sx={styles.back}
          color="primary"
        >
          ← {trans(Lang.catalog.back)}
        </Typography>

        {notFound && (
          <Typography variant="t2">{trans(Lang.catalog.not_found)}</Typography>
        )}

        {product && (
          <Box sx={styles.layout} data-testid="product-detail">
            <Box sx={styles.gallery}>
              <Box sx={styles.imageBox}>
                {activeImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={activeImage} alt={product.name} />
                ) : (
                  product.name.charAt(0).toUpperCase()
                )}
              </Box>
              {images.length > 1 && (
                <Box sx={styles.thumbs} data-testid="product-gallery-thumbs">
                  {images.map((url, idx) => {
                    const resolved = resolveMediaUrl(url) ?? url
                    return (
                      <Box
                        key={url}
                        component="button"
                        type="button"
                        sx={[
                          styles.thumb,
                          idx === selectedIndex && styles.thumbActive,
                        ]}
                        onClick={() => setSelectedIndex(idx)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolved}
                          alt={`${product.name}-${idx + 1}`}
                        />
                      </Box>
                    )
                  })}
                </Box>
              )}
            </Box>

            <Box sx={styles.info}>
              <Typography variant="h5" sx={styles.name}>
                {product.name}
              </Typography>
              <Typography variant="c3" sx={styles.muted}>
                {trans(Lang.catalog.category)}: {product.categoryName}
              </Typography>
              <Typography
                variant="h5"
                sx={styles.price}
                data-testid="product-price"
              >
                {priceDisplay}
              </Typography>
              <Chip
                size="small"
                sx={styles.chip}
                color={activeStock > 0 ? 'success' : 'default'}
                data-testid="product-stock-chip"
                label={
                  activeStock > 0
                    ? trans(Lang.catalog.in_stock, [activeStock])
                    : trans(Lang.catalog.out_of_stock)
                }
              />

              {selectedVariant?.sku && (
                <Typography
                  variant="c3"
                  sx={styles.muted}
                  data-testid="product-sku"
                >
                  {trans(Lang.catalog.sku_label)}: {selectedVariant.sku}
                </Typography>
              )}

              {hasVariants && (
                <Box sx={styles.variantsBox}>
                  {optionGroups.map((group) => (
                    <Box key={group.name} data-testid="option-group-selector">
                      <Typography variant="t2" sx={{ mb: 1 }}>
                        {group.name}
                      </Typography>
                      <Box sx={styles.variantList}>
                        {group.values.map((val) => {
                          const active = selectedAttrs[group.name] === val
                          const oos = isValueOutOfStock(group.name, val)
                          return (
                            <Box
                              key={val}
                              component="button"
                              type="button"
                              data-testid={`option-${group.name}`}
                              aria-pressed={active}
                              sx={[
                                styles.variantBtn,
                                active && styles.variantBtnActive,
                                oos && styles.variantBtnOutOfStock,
                              ]}
                              onClick={() => handleSelectAttr(group.name, val)}
                            >
                              <Typography variant="c2">{val}</Typography>
                            </Box>
                          )
                        })}
                      </Box>
                    </Box>
                  ))}
                  {variantError && (
                    <Typography
                      variant="c3"
                      sx={styles.variantError}
                      data-testid="variant-required-error"
                    >
                      {trans(Lang.catalog.select_variant_prompt)}
                    </Typography>
                  )}
                </Box>
              )}

              <Box sx={styles.quantityRow}>
                <Typography variant="c2">
                  {trans(Lang.catalog.quantity)}
                </Typography>
                <Box sx={styles.stepper}>
                  <Box
                    component="button"
                    type="button"
                    sx={styles.stepBtn}
                    disabled={isOutOfStock || safeQty <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    −
                  </Box>
                  <Typography variant="c2" sx={styles.stepValue}>
                    {safeQty}
                  </Typography>
                  <Box
                    component="button"
                    type="button"
                    sx={styles.stepBtn}
                    disabled={isOutOfStock || safeQty >= activeStock}
                    onClick={() =>
                      setQuantity((q) => Math.min(activeStock, q + 1))
                    }
                  >
                    +
                  </Box>
                </Box>
              </Box>

              <Box sx={styles.purchaseActions}>
                <Button
                  type="secondary"
                  disabled={isOutOfStock}
                  sx={isOutOfStock ? styles.purchaseBtnDisabled : undefined}
                  onClick={() => handlePurchase('cart')}
                >
                  {trans(Lang.catalog.add_to_cart)}
                </Button>
                <Button
                  disabled={isOutOfStock}
                  sx={isOutOfStock ? styles.purchaseBtnDisabled : undefined}
                  onClick={() => handlePurchase('buy')}
                >
                  {trans(Lang.catalog.buy_now)}
                </Button>
              </Box>

              <Typography variant="t2">
                {trans(Lang.catalog.description)}
              </Typography>
              <Typography variant="c2" sx={styles.description}>
                {product.description || trans(Lang.catalog.no_description)}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </PageLayout>
  )
}
