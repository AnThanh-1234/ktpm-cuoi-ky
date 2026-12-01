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

/** Home = product catalog: search, category filter (incl. sub-categories) and paging. */
export default function Home() {
  const catalog = useCatalog()

  return (
    <PageLayout
      title={trans(Lang.catalog.title)}
      subTitle={trans(Lang.catalog.subtitle)}
    >
      <Box sx={styles.container}>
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

        <GridView<IProduct>
          data={catalog.data}
          getKey={(p) => p.id}
          columns={{ xs: 1, sm: 2, md: 3, lg: 4 }}
          onPageChange={catalog.setPage}
          renderItem={(p) => (
            <Card
              component={Link}
              href={`/products/${p.id}`}
              sx={styles.card}
              data-testid="product-card"
            >
              <Box sx={styles.imageBox}>
                {resolveMediaUrl(p.imageUrl ?? p.imageUrls?.[0]) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolveMediaUrl(p.imageUrl ?? p.imageUrls?.[0])!}
                    alt={p.name}
                  />
                ) : (
                  p.name.charAt(0).toUpperCase()
                )}
              </Box>
              <Box sx={styles.cardBody}>
                <Typography variant="t2" sx={styles.name}>
                  {p.name}
                </Typography>
                <Typography variant="c4" sx={styles.muted}>
                  {p.categoryName}
                </Typography>
                <Typography variant="h5" sx={styles.price}>
                  {p.variants &&
                  p.variants.length > 1 &&
                  Math.min(...p.variants.map((v) => v.price)) !==
                    Math.max(...p.variants.map((v) => v.price))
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
            </Card>
          )}
        />
      </Box>
    </PageLayout>
  )
}
