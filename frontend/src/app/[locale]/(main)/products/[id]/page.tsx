/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useState } from 'react'
import { Box, Chip, Typography } from '@mui/material'
import { Link } from '@/app/routes'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import { resolveMediaUrl } from '@/shared/environment'
import { formatMoney, trans } from '@/shared/utils'
import { styles, useProductDetail } from '.'

export default function ProductDetail() {
  const { product, loading, notFound } = useProductDetail()
  const [selectedIndex, setSelectedIndex] = useState(0)

  const images =
    product?.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : product?.imageUrl
        ? [product.imageUrl]
        : []
  const activeImage = resolveMediaUrl(images[selectedIndex] ?? images[0])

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
