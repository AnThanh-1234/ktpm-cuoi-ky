/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { useLocale } from 'next-intl'
import { Link } from '@/app/routes'
import { Lang } from '@/i18n/lang'
import { IProductShop } from '@/shared/interfaces/product.interface'
import { showSnackBar } from '@/shared/shared.slice'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { styles } from '.'

interface ShopCardProps {
  shop: IProductShop
  categoryName?: string | null
}

export function ShopCard({ shop, categoryName }: ShopCardProps) {
  const dispatch = useAppDispatch()
  const locale = useLocale()
  const joinedText = new Date(shop.joinedAt).toLocaleDateString(
    locale === 'en' ? 'en-US' : 'vi-VN',
    { year: 'numeric', month: '2-digit', day: '2-digit' },
  )
  const initial = shop.name.trim().charAt(0).toUpperCase() || 'S'

  return (
    <Box sx={styles.shopCard} data-testid="product-shop-card">
      <Box sx={styles.shopLeft}>
        <Box sx={styles.shopAvatarWrap}>
          <Box sx={styles.shopAvatar}>{initial}</Box>
          <Box sx={styles.shopBadge}>{trans(Lang.catalog.shop_badge)}</Box>
        </Box>

        <Box sx={styles.shopIdentity}>
          <Typography variant="h6" sx={styles.shopName}>
            {shop.name}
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
                dispatch(showSnackBar(trans(Lang.catalog.shop_chat_coming)))
              }
            >
              {trans(Lang.catalog.shop_chat_now)}
            </Box>
            <Box
              component={Link}
              href={`/?sellerId=${encodeURIComponent(shop.sellerId)}`}
              sx={styles.shopViewBtn}
            >
              {trans(Lang.catalog.shop_view)}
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
            {shop.productCount}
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
            {joinedText}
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
        <Box sx={styles.shopMetricItem}>
          <Typography variant="c3" sx={styles.muted}>
            {trans(Lang.catalog.category)}
          </Typography>
          <Typography variant="t2" sx={styles.shopMetricValue}>
            {categoryName || '—'}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
