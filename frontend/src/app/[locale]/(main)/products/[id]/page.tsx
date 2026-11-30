/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Chip, Typography } from '@mui/material'
import { Link } from '@/app/routes'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import { formatMoney, trans } from '@/shared/utils'
import { styles, useProductDetail } from '.'

export default function ProductDetail() {
  const { product, loading, notFound } = useProductDetail()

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
            <Box sx={styles.imageBox}>
              {product.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.imageUrl} alt={product.name} />
              ) : (
                product.name.charAt(0).toUpperCase()
              )}
            </Box>

            <Box sx={styles.info}>
              <Typography variant="h5" sx={styles.name}>
                {product.name}
              </Typography>
              <Typography variant="c3" sx={styles.muted}>
                {trans(Lang.catalog.category)}: {product.categoryName}
              </Typography>
              <Typography variant="h5" sx={styles.price}>
                {formatMoney(product.price)}
              </Typography>
              <Chip
                size="small"
                sx={styles.chip}
                color={product.stock > 0 ? 'success' : 'default'}
                label={
                  product.stock > 0
                    ? trans(Lang.catalog.in_stock, [product.stock])
                    : trans(Lang.catalog.out_of_stock)
                }
              />
              <Typography variant="t2">
                {trans(Lang.catalog.description)}
              </Typography>
              <Typography variant="c2" sx={styles.description}>
                {product.description || trans(Lang.catalog.no_description)}
              </Typography>
              {/* TODO(C): nút "Thêm vào giỏ" (CartService) đặt ở đây. */}
            </Box>
          </Box>
        )}
      </Box>
    </PageLayout>
  )
}
