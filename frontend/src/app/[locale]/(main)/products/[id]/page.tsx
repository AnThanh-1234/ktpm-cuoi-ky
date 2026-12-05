/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useState } from 'react'
import { Box, Typography } from '@mui/material'
import { useLocale } from 'next-intl'
import { Link, routes } from '@/app/routes'
import { notifyCartUpdated } from '@/components/header'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi, REDIRECT } from '@/shared/constants'
import { resolveMediaUrl } from '@/shared/environment'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { ICart } from '@/shared/interfaces/cart.interface'
import { IProductVariant } from '@/shared/interfaces/product.interface'
import { Role } from '@/shared/shared.enum'
import { hideLoading, showLoading, showSnackBar } from '@/shared/shared.slice'
import { formatMoney, trans } from '@/shared/utils'
import { pushScreen } from '@/shared/utils.router'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { ReviewsSection, ShopCard, styles, useProductDetail } from '.'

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
  const { product, shopProducts, loading, notFound } = useProductDetail()
  const dispatch = useAppDispatch()
  const locale = useLocale()
  const { isLogged, userInfo } = useAppSelector((s) => s.shared)

  const [manualImageUrl, setManualImageUrl] = useState<string | null>(null)
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({})
  const [variantError, setVariantError] = useState(false)
  const [quantity, setQuantity] = useState(1)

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

  const matchedVariantImage = (() => {
    if (selectedVariant?.imageUrl) return selectedVariant.imageUrl
    const pickedEntries = Object.entries(selectedAttrs).filter(([, v]) =>
      Boolean(v),
    )
    if (pickedEntries.length === 0) return null
    const partial = variants.find(
      (v) =>
        Boolean(v.imageUrl) &&
        pickedEntries.every(([k, val]) => (v.attributes ?? {})[k] === val),
    )
    return partial?.imageUrl ?? null
  })()

  const baseImages =
    product?.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : product?.imageUrl
        ? [product.imageUrl]
        : []
  const images = Array.from(
    new Set([
      ...baseImages,
      ...variants
        .map((v) => v.imageUrl)
        .filter((u): u is string => Boolean(u && u.trim())),
    ]),
  )
  const activeImageUrl =
    manualImageUrl ?? matchedVariantImage ?? images[0] ?? null
  const activeImage = resolveMediaUrl(activeImageUrl)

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

  const getOptionThumb = (groupName: string, value: string): string | null => {
    const found = variants.find(
      (v) => Boolean(v.imageUrl) && (v.attributes ?? {})[groupName] === value,
    )
    return resolveMediaUrl(found?.imageUrl ?? null)
  }

  const handleSelectAttr = (groupName: string, value: string) => {
    const next = { ...selectedAttrs, [groupName]: value }
    setSelectedAttrs(next)
    setManualImageUrl(null)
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

  const handlePurchase = async (mode: 'cart' | 'buy') => {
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

    dispatch(showLoading())
    try {
      await apiClient.post<ICart, IBaseResponse<ICart>>(PathApi.cartItems, {
        productId: product.id,
        quantity: safeQty,
        ...(selectedVariant ? { variantId: selectedVariant.id } : {}),
      })
      notifyCartUpdated()
      if (mode === 'buy') {
        pushScreen(routes.checkout.path)
        return
      }
      const label = selectedVariant
        ? `${product.name} (${formatVariantLabel(selectedVariant)})`
        : product.name
      dispatch(
        showSnackBar(trans(Lang.catalog.added_to_cart, [label, safeQty])),
      )
    } catch {
      // apiClient shows the shared error dialog (e.g. out of stock / 409).
    } finally {
      dispatch(hideLoading())
    }
  }

  const handleCopyLink = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(window.location.href).catch(() => {})
    }
    dispatch(showSnackBar(trans(Lang.catalog.copied_link)))
  }

  const shopInfo = product
    ? (product.shop ?? {
        sellerId: product.sellerId,
        name: trans(Lang.catalog.sold_by),
        productCount: shopProducts.length + 1,
        joinedAt: product.createdAt,
      })
    : null

  const listedDate = product
    ? new Date(product.createdAt).toLocaleDateString(
        locale === 'en' ? 'en-US' : 'vi-VN',
        { year: 'numeric', month: '2-digit', day: '2-digit' },
      )
    : ''

  return (
    <PageLayout
      isLoading={loading}
      isFull
      sxLayout={styles.pageLayout}
      sxContent={styles.pageContent}
    >
      <Box sx={styles.container}>
        <Box sx={styles.topBar}>
          <Box sx={styles.breadcrumb}>
            <Typography
              component={Link}
              href="/"
              variant="c3"
              sx={styles.breadcrumbLink}
            >
              {trans(Lang.catalog.home_breadcrumb)}
            </Typography>
            {product?.categoryName && (
              <>
                <Typography variant="c3">›</Typography>
                <Typography
                  component={Link}
                  href={`/?categoryId=${encodeURIComponent(product.categoryId)}`}
                  variant="c3"
                  sx={styles.breadcrumbLink}
                >
                  {product.categoryName}
                </Typography>
              </>
            )}
            {product && (
              <>
                <Typography variant="c3">›</Typography>
                <Typography variant="c3" sx={styles.breadcrumbCurrent}>
                  {product.name}
                </Typography>
              </>
            )}
          </Box>

          <Typography component={Link} href="/" variant="c3" sx={styles.back}>
            ← {trans(Lang.catalog.back)}
          </Typography>
        </Box>

        {notFound && (
          <Typography variant="t2">{trans(Lang.catalog.not_found)}</Typography>
        )}

        {product && (
          <>
            {/* Block 1: Main Shopee-style Product Card */}
            <Box sx={styles.mainCard} data-testid="product-detail">
              <Box sx={styles.gallery}>
                <Box sx={styles.imageBox} data-testid="product-main-image-box">
                  {activeImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeImage}
                      alt={product.name}
                      data-testid="product-main-image"
                    />
                  ) : (
                    product.name.charAt(0).toUpperCase()
                  )}
                </Box>

                {images.length > 1 && (
                  <Box sx={styles.thumbs} data-testid="product-gallery-thumbs">
                    {images.map((url, idx) => {
                      const resolved = resolveMediaUrl(url) ?? url
                      const isActive = url === activeImageUrl
                      return (
                        <Box
                          key={url}
                          component="button"
                          type="button"
                          sx={[styles.thumb, isActive && styles.thumbActive]}
                          onClick={() => setManualImageUrl(url)}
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

                <Box sx={styles.galleryFooter}>
                  <Box
                    component="button"
                    type="button"
                    sx={styles.shareBtn}
                    onClick={handleCopyLink}
                  >
                    {trans(Lang.catalog.share_label)}
                  </Box>
                  <Typography variant="c4" sx={styles.muted}>
                    {trans(Lang.catalog.shop_guarantee_value)}
                  </Typography>
                </Box>
              </Box>

              <Box sx={styles.info}>
                <Box sx={styles.titleRow}>
                  <Box component="span" sx={styles.preferredTag}>
                    {trans(Lang.catalog.shop_badge)}
                  </Box>
                  <Typography variant="h5" sx={styles.name}>
                    {product.name}
                  </Typography>
                </Box>

                <Box sx={styles.metaRow}>
                  <Box
                    component="span"
                    sx={
                      activeStock > 0
                        ? styles.stockStatusBadge
                        : styles.outOfStockBadge
                    }
                    data-testid="product-stock-chip"
                  >
                    {activeStock > 0
                      ? trans(Lang.catalog.in_stock, [activeStock])
                      : trans(Lang.catalog.out_of_stock)}
                  </Box>
                  {product.categoryName && (
                    <Typography variant="c3" sx={styles.muted}>
                      {trans(Lang.catalog.category)}: {product.categoryName}
                    </Typography>
                  )}
                  {selectedVariant?.sku && (
                    <Typography
                      variant="c3"
                      sx={styles.muted}
                      data-testid="product-sku"
                    >
                      {trans(Lang.catalog.sku_label)}: {selectedVariant.sku}
                    </Typography>
                  )}
                </Box>

                <Box sx={styles.priceBox}>
                  <Typography
                    variant="h4"
                    sx={styles.price}
                    data-testid="product-price"
                  >
                    {priceDisplay}
                  </Typography>
                </Box>

                <Box sx={styles.formRow}>
                  <Typography variant="c2" sx={styles.formLabel}>
                    {trans(Lang.catalog.shipping_label)}
                  </Typography>
                  <Typography variant="c2" sx={styles.shippingText}>
                    {trans(Lang.catalog.shipping_note)}
                  </Typography>
                </Box>

                {hasVariants && (
                  <Box sx={styles.variantsBox}>
                    {optionGroups.map((group) => (
                      <Box
                        key={group.name}
                        sx={styles.formRow}
                        data-testid="option-group-selector"
                      >
                        <Typography variant="c2" sx={styles.formLabel}>
                          {group.name}
                        </Typography>
                        <Box sx={styles.variantList}>
                          {group.values.map((val) => {
                            const active = selectedAttrs[group.name] === val
                            const oos = isValueOutOfStock(group.name, val)
                            const thumb = getOptionThumb(group.name, val)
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
                                onClick={() =>
                                  handleSelectAttr(group.name, val)
                                }
                              >
                                {thumb && (
                                  <Box
                                    component="img"
                                    src={thumb}
                                    alt={val}
                                    sx={styles.variantThumb}
                                  />
                                )}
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

                <Box sx={styles.formRow}>
                  <Typography variant="c2" sx={styles.formLabel}>
                    {trans(Lang.catalog.quantity)}
                  </Typography>
                  <Box sx={styles.quantityControl}>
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
                    <Typography variant="c3" sx={styles.muted}>
                      {activeStock > 0
                        ? trans(Lang.catalog.available_pieces, [activeStock])
                        : trans(Lang.catalog.out_of_stock)}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={styles.purchaseActions}>
                  <Box
                    component="button"
                    type="button"
                    disabled={isOutOfStock}
                    sx={styles.addToCartBtn}
                    onClick={() => void handlePurchase('cart')}
                  >
                    {trans(Lang.catalog.add_to_cart)}
                  </Box>
                  <Box
                    component="button"
                    type="button"
                    disabled={isOutOfStock}
                    sx={styles.buyNowBtn}
                    onClick={() => void handlePurchase('buy')}
                  >
                    {trans(Lang.catalog.buy_now)}
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Block 2: Shopee-style Shop Info Card */}
            {shopInfo && (
              <ShopCard shop={shopInfo} categoryName={product.categoryName} />
            )}

            {/* Block 3: Specifications & Description + Top Picks From Shop */}
            <Box
              sx={
                shopProducts.length > 0
                  ? styles.bottomLayout
                  : { display: 'block' }
              }
            >
              <Box sx={styles.detailCard} data-testid="product-specifications">
                <Typography variant="t2" sx={styles.sectionHeading}>
                  {trans(Lang.catalog.specifications_title)}
                </Typography>

                <Box sx={styles.specsList}>
                  <Box sx={styles.specRow}>
                    <Typography variant="c2" sx={styles.muted}>
                      {trans(Lang.catalog.category)}
                    </Typography>
                    <Box sx={styles.breadcrumb}>
                      <Typography
                        component={Link}
                        href="/"
                        variant="c2"
                        sx={styles.breadcrumbLink}
                      >
                        {trans(Lang.catalog.home_breadcrumb)}
                      </Typography>
                      {product.categoryName && (
                        <>
                          <Typography variant="c2">›</Typography>
                          <Typography
                            component={Link}
                            href={`/?categoryId=${encodeURIComponent(product.categoryId)}`}
                            variant="c2"
                            sx={styles.breadcrumbLink}
                          >
                            {product.categoryName}
                          </Typography>
                        </>
                      )}
                    </Box>
                  </Box>

                  <Box sx={styles.specRow}>
                    <Typography variant="c2" sx={styles.muted}>
                      {trans(Lang.catalog.spec_stock)}
                    </Typography>
                    <Typography variant="c2">{activeStock}</Typography>
                  </Box>

                  <Box sx={styles.specRow}>
                    <Typography variant="c2" sx={styles.muted}>
                      {trans(Lang.catalog.spec_variants)}
                    </Typography>
                    <Typography variant="c2">
                      {hasVariants
                        ? `${optionGroups.map((g) => g.name).join(', ')} (${trans(Lang.catalog.variant_count, [variants.length])})`
                        : trans(Lang.catalog.spec_single_item)}
                    </Typography>
                  </Box>

                  {selectedVariant?.sku && (
                    <Box sx={styles.specRow}>
                      <Typography variant="c2" sx={styles.muted}>
                        {trans(Lang.catalog.sku_label)}
                      </Typography>
                      <Typography variant="c2">
                        {selectedVariant.sku}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={styles.specRow}>
                    <Typography variant="c2" sx={styles.muted}>
                      {trans(Lang.catalog.spec_created_at)}
                    </Typography>
                    <Typography variant="c2">{listedDate}</Typography>
                  </Box>
                </Box>

                <Typography variant="t2" sx={styles.sectionHeading}>
                  {trans(Lang.catalog.description_title)}
                </Typography>
                <Typography variant="c2" sx={styles.description}>
                  {product.description || trans(Lang.catalog.no_description)}
                </Typography>
              </Box>

              {shopProducts.length > 0 && (
                <Box sx={styles.sidebarCard} data-testid="shop-top-picks">
                  <Typography variant="t2" sx={styles.sidebarTitle}>
                    {trans(Lang.catalog.top_picks_from_shop)}
                  </Typography>
                  <Box sx={styles.sidebarList}>
                    {shopProducts.map((sp) => {
                      const img = resolveMediaUrl(
                        sp.imageUrl ?? sp.imageUrls?.[0],
                      )
                      return (
                        <Box
                          key={sp.id}
                          component={Link}
                          href={`/products/${sp.id}`}
                          sx={styles.sidebarItem}
                        >
                          <Box sx={styles.sidebarImgBox}>
                            {img ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={img} alt={sp.name} />
                            ) : (
                              sp.name.charAt(0).toUpperCase()
                            )}
                          </Box>
                          <Typography variant="c2" sx={styles.sidebarName}>
                            {sp.name}
                          </Typography>
                          <Typography variant="t2" sx={styles.sidebarPrice}>
                            {formatMoney(sp.price)}
                          </Typography>
                        </Box>
                      )
                    })}
                  </Box>
                </Box>
              )}
            </Box>

            <ReviewsSection productId={product.id} />
          </>
        )}
      </Box>
    </PageLayout>
  )
}
