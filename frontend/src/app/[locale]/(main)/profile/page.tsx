/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { Suspense } from 'react'
import { Link, routes } from '@/app/routes'
import { PageLayout } from '@/components/page-layout'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { styles } from './_styles'
import { useProfile } from './_use-profile'

function ProfileContent() {
  const profile = useProfile()

  if (!profile.userInfo) {
    return null
  }

  const initial = profile.userInfo.name?.trim().charAt(0).toUpperCase() || 'U'

  return (
    <PageLayout
      isFull
      sxLayout={styles.pageLayout}
      sxContent={styles.pageContent}
    >
      <Box sx={styles.container}>
        {/* Left account navigation sidebar */}
        <Box component="aside" sx={styles.sidebar}>
          <Box sx={styles.sidebarUser}>
            <Box sx={styles.sidebarAvatar}>{initial}</Box>
            <Box sx={styles.sidebarUserMeta}>
              <Typography sx={styles.sidebarUserName}>
                {profile.userInfo.name}
              </Typography>
              <Typography sx={styles.sidebarUserEmail}>
                {profile.userInfo.email}
              </Typography>
            </Box>
          </Box>

          <Box component="nav" sx={styles.navList}>
            {profile.sections.map((section) => {
              const isActive = section.key === profile.activeKey
              return (
                <Box
                  key={section.key}
                  component="button"
                  type="button"
                  onClick={() => profile.selectSection(section.key)}
                  data-testid={`profile-tab-${section.key}`}
                  sx={[styles.navItem, isActive && styles.navItemActive]}
                >
                  {trans(section.menuLabelKey)}
                </Box>
              )
            })}

            <Box sx={styles.navDivider} />

            <Box component={Link} href={routes.orders.path} sx={styles.navItem}>
              {trans(Lang.profile.menu_orders)}
            </Box>
            <Box component={Link} href={routes.cart.path} sx={styles.navItem}>
              {trans(Lang.profile.menu_cart)}
            </Box>
          </Box>
        </Box>

        {/* Right active section panel */}
        <Box component="section" sx={styles.panel}>
          <Box sx={styles.panelHeader}>
            <Box>
              <Typography variant="h5" sx={styles.panelTitle}>
                {trans(profile.activeSection.titleKey)}
              </Typography>
              <Typography sx={styles.panelDesc}>
                {trans(profile.activeSection.descriptionKey)}
              </Typography>
            </Box>
          </Box>

          {profile.activeSection.render({
            user: profile.userInfo,
            onNavigate: profile.navigate,
          })}
        </Box>
      </Box>
    </PageLayout>
  )
}

export default function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <ProfileContent />
    </Suspense>
  )
}
