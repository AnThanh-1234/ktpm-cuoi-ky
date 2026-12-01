/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { Link, routes } from '@/app/routes'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { styles } from '.'

export default function Footer() {
  return (
    <Box component="footer" sx={styles.footer}>
      <Box sx={styles.inner}>
        <Box sx={styles.columns}>
          <Box sx={styles.column}>
            <Typography sx={styles.colTitle}>
              {trans(Lang.footer.customer_care)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.help_center)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.buying_guide)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.shipping_policy)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.return_policy)}
            </Typography>
          </Box>

          <Box sx={styles.column}>
            <Typography sx={styles.colTitle}>
              {trans(Lang.footer.about_title)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.about_intro)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.terms)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.privacy)}
            </Typography>
          </Box>

          <Box sx={styles.column}>
            <Typography sx={styles.colTitle}>
              {trans(Lang.footer.payment_title)}
            </Typography>
            <Box sx={styles.badgeRow}>
              <Box component="span" sx={styles.payBadge}>
                COD
              </Box>
              <Box component="span" sx={styles.payBadge}>
                MoMo
              </Box>
            </Box>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.payment_cod)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.payment_momo)}
            </Typography>
            <Typography sx={styles.colItem}>
              {trans(Lang.footer.shipping_nationwide)}
            </Typography>
          </Box>

          <Box sx={styles.column}>
            <Typography sx={styles.colTitle}>
              {trans(Lang.footer.quick_links)}
            </Typography>
            <Box component={Link} href={routes.home.path} sx={styles.colLink}>
              {trans(Lang.home.name)}
            </Box>
            <Box component={Link} href={routes.login.path} sx={styles.colLink}>
              {trans(Lang.login.name)}
            </Box>
            <Box
              component={Link}
              href={routes.register.path}
              sx={styles.colLink}
            >
              {trans(Lang.register.name)}
            </Box>
          </Box>
        </Box>

        <Box sx={styles.bottomBar}>
          <Typography variant="c4" sx={styles.copyright}>
            {trans(Lang.footer.copyright, [new Date().getFullYear()])}
          </Typography>
          <Typography variant="c4" sx={styles.copyright}>
            {trans(Lang.header.tagline)}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}
