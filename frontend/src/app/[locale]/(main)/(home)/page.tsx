/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Card, Chip, Typography } from '@mui/material'
import { useLocale } from 'next-intl'
import { Link } from '@/app/routes'
import GridView from '@/components/grid-view'
import { Input } from '@/components/input'
import { PageLayout } from '@/components/page-layout'
import { Select } from '@/components/select'
import { Lang } from '@/i18n/lang'
import { resolveMediaUrl } from '@/shared/environment'
import { IProduct } from '@/shared/interfaces/product.interface'
import { showSnackBar } from '@/shared/shared.slice'
import { formatMoney, trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { styles, useCatalog } from '.'

/** Home = modern storefront catalog: hero banner (or shop banner when viewing a shop), search, category filter & Shopee-inspired cards. */
export default function Home() {
  const catalog = useCatalog()
  const dispatch = useAppDispatch()
  const locale = useLocale()

  const shopName = catalog.activeShop?.name || trans(Lang.catalog.sold_by)
  const shopInitial = shopName.trim().charAt(0).toUpperCase() || 'S'
  const shopJoinedText = catalog.activeShop?.joinedAt
    ? new Date(catalog.activeShop.joinedAt).toLocaleDateString(
        locale === 'en' ? 'en-US' : 'vi-VN',
        { year: 'numeric', month: '2-digit', day: '2-digit' },
      )
    : '—'
  const shopProductCount =
    catalog.activeShop?.productCount ?? catalog.data?.totalItem ?? 0

  return (
    <PageLayout sxLayout={{ marginTop: '0 !important' }}>
      <Box sx={styles.container}>
        {/* Top Banner: Shop Profile Banner when viewing a shop, otherwise Storefront Hero */}
        {catalog.sellerId ? (
          <Box sx={styles.shopHero} data-testid="home-shop-banner">
            <Box sx={styles.shopHeroLeft}>
              <Box sx={styles.shopAvatarWrap}>
                <Box sx={styles.shopAvatar}>{shopInitial}</Box>
                <Box sx={styles.shopBadge}>
                  {trans(Lang.catalog.shop_badge)}
                </Box>
              </Box>
              <Box sx={styles.shopIdentity}>
                <Typography variant="h5" sx={styles.shopName}>
                  {shopName}
                </Typography>
                <Box sx={styles.shopStatusRow}>
                  <Box component="span" sx={styles.onlineDot} />
                  <Typography variant="c3" sx={styles.muted}>
                    {trans(Lang.catalog.shop_online)}
                  </Typography>
                </Box>
                <Box sx={styles.shopActions}>
                  <Box
                    component="button"
                    type="button"
                    sx={styles.shopChatBtn}
                    onClick={() =>
                      dispatch(
                        showSnackBar(trans(Lang.catalog.shop_chat_coming)),
                      )
                    }
                  >
                    {trans(Lang.catalog.shop_chat_now)}
                  </Box>
                  <Box
                    component="button"
                    type="button"
                    sx={styles.clearShopBtn}
                    onClick={catalog.clearSellerFilter}
                  >
                    {trans(Lang.catalog.clear_shop_filter)}
                  </Box>
                </Box>
              </Box>
            </Box>

            <Box sx={styles.shopMetrics}>
              <Box sx={styles.shopMetricItem}>
                <Typography variant="c3" sx={styles.muted}>
                  {trans(Lang.catalog.shop_products)}
                </Typography>
                <Typography variant="t2" sx={styles.shopMetricValue}>
                  {shopProductCount}
                </Typography>
              </Box>
              <Box sx={styles.shopMetricItem}>
                <Typography variant="c3" sx={styles.muted}>
                  {trans(Lang.catalog.shop_response_rate)}
                </Typography>
                <Typography variant="t2" sx={styles.shopMetricValue}>
                  100%
                </Typography>
              </Box>
              <Box sx={styles.shopMetricItem}>
                <Typography variant="c3" sx={styles.muted}>
                  {trans(Lang.catalog.shop_joined)}
                </Typography>
                <Typography variant="t2" sx={styles.shopMetricValue}>
                  {shopJoinedText}
                </Typography>
              </Box>
              <Box sx={styles.shopMetricItem}>
                <Typography variant="c3" sx={styles.muted}>
                  {trans(Lang.catalog.shop_guarantee)}
                </Typography>
                <Typography variant="t2" sx={styles.shopMetricValue}>
                  {trans(Lang.catalog.shop_guarantee_value)}
                </Typography>
              </Box>
              <Box sx={styles.shopMetricItem}>
                <Typography variant="c3" sx={styles.muted}>
                  {trans(Lang.catalog.shop_response_time)}
                </Typography>
                <Typography variant="t2" sx={styles.shopMetricValue}>
                  {trans(Lang.catalog.shop_response_fast)}
                </Typography>
              </Box>
            </Box>
          </Box>
        ) : (
          <Box sx={styles.hero} data-testid="home-hero-banner">
            <Box component="span" sx={styles.heroBadge}>
              {trans(Lang.catalog.hero_badge)}
            </Box>
            <Typography variant="h4" sx={styles.heroHeading}>
              {trans(Lang.catalog.hero_heading)}
            </Typography>
            <Typography variant="c2" sx={styles.heroDesc}>
              {trans(Lang.catalog.hero_desc)}
            </Typography>
          </Box>
        )}

        {/* Search & Category Filter Toolbar */}
        <Box sx={styles.toolbar}>
          <Box sx={styles.filters}>
            <Input
              sx={styles.search}
              name="keyword"
              label={trans(Lang.catalog.search)}
              maxLength={100}
              value={catalog.keyword}
              onChange={catalog.setKeyword}
            />
            <Select
              sx={styles.categorySelect}
              label={trans(Lang.catalog.category)}
              data={catalog.categoryOptions}
              value={catalog.category}
              onChange={catalog.setCategory}
            />
            {catalog.data && (
              <Typography variant="c3" sx={styles.total}>
                {trans(Lang.catalog.total, [catalog.data.totalItem])}
              </Typography>
            )}
          </Box>

          {catalog.categoryTree.length > 0 && (
            <Box sx={styles.quickCats}>
              <Box
                component="button"
                type="button"
                sx={[
                  styles.catPill,
                  catalog.category.value === '' && styles.catPillActive,
                ]}
                onClick={() => catalog.setCategory(catalog.categoryOptions[0])}
              >
                {trans(Lang.catalog.category_all)}
              </Box>
              {catalog.categoryTree.map((root) => {
                const isActive = catalog.category.value === root.id
                return (
                  <Box
                    key={root.id}
                    component="button"
                    type="button"
                    sx={[styles.catPill, isActive && styles.catPillActive]}
                    onClick={() =>
                      catalog.setCategory({
                        value: root.id,
                        label: root.name,
                        isNotTrans: true,
                      })
                    }
                  >
                    {root.name} ({root.productCount})
                  </Box>
                )
              })}
            </Box>
          )}
        </Box>

        <GridView<IProduct>
          data={catalog.data}
          getKey={(p) => p.id}
          columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
          onPageChange={catalog.setPage}
          renderItem={(p) => {
            const img = resolveMediaUrl(p.imageUrl ?? p.imageUrls?.[0])
            const hasPriceRange =
              p.variants &&
              p.variants.length > 1 &&
              Math.min(...p.variants.map((v) => v.price)) !==
                Math.max(...p.variants.map((v) => v.price))
            return (
              <Card
                component={Link}
                href={`/products/${p.id}`}
                sx={styles.card}
                data-testid="product-card"
              >
                <Box sx={styles.imageBox}>
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={p.name} />
                  ) : (
                    p.name.charAt(0).toUpperCase()
                  )}
                  {p.categoryName && (
                    <Box component="span" sx={styles.categoryTag}>
                      {p.categoryName}
                    </Box>
                  )}
                  {p.variants && p.variants.length > 0 && (
                    <Box component="span" sx={styles.variantTag}>
                      {trans(Lang.catalog.variant_count, [p.variants.length])}
                    </Box>
                  )}
                </Box>
                <Box sx={styles.cardBody}>
                  <Typography variant="t2" sx={styles.name}>
                    {p.name}
                  </Typography>
                  <Box sx={styles.cardFooter}>
                    <Typography variant="h6" sx={styles.price}>
                      {hasPriceRange
                        ? trans(Lang.catalog.price_from, [formatMoney(p.price)])
                        : formatMoney(p.price)}
                    </Typography>
                    <Chip
                      size="small"
                      sx={styles.chip}
                      color={p.stock > 0 ? 'success' : 'default'}
                      label={
                        p.stock > 0
                          ? trans(Lang.catalog.in_stock, [p.stock])
                          : trans(Lang.catalog.out_of_stock)
                      }
                    />
                  </Box>
                </Box>
              </Card>
            )
          }}
        />
      </Box>
    </PageLayout>
  )
}
