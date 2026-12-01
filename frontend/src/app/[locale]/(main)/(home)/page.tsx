/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Card, Chip, Typography } from '@mui/material'
import { Link } from '@/app/routes'
import GridView from '@/components/grid-view'
import { Input } from '@/components/input'
import { PageLayout } from '@/components/page-layout'
import { Select } from '@/components/select'
import { Lang } from '@/i18n/lang'
import { resolveMediaUrl } from '@/shared/environment'
import { IProduct } from '@/shared/interfaces/product.interface'
import { formatMoney, trans } from '@/shared/utils'
import { styles, useCatalog } from '.'

/** Home = modern storefront catalog: hero banner, search, category filter & Shopee-inspired cards. */
export default function Home() {
  const catalog = useCatalog()

  return (
    <PageLayout
      title={trans(Lang.catalog.title)}
      subTitle={trans(Lang.catalog.subtitle)}
    >
      <Box sx={styles.container}>
        {/* Modern Storefront Hero */}
        <Box sx={styles.hero}>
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

        {catalog.sellerId && (
          <Box sx={styles.shopFilterBanner}>
            <Typography variant="c2">
              {trans(Lang.catalog.filtering_by_shop)}
            </Typography>
            <Box
              component="button"
              type="button"
              sx={styles.clearShopBtn}
              onClick={catalog.clearSellerFilter}
            >
              {trans(Lang.catalog.clear_shop_filter)}
            </Box>
          </Box>
        )}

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
