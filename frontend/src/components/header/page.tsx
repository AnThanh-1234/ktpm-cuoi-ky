/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, MenuItem, Select, Typography } from '@mui/material'
import { Suspense } from 'react'
import { Link, routes } from '@/app/routes'
import NotificationBell from '@/components/notification-bell'
import { Lang } from '@/i18n/lang'
import Constants from '@/shared/constants'
import { trans } from '@/shared/utils'
import { CustomerHeaderMenu } from './_customer-menu'
import { StoreBrandIcon } from './_icons'
import { RoleNavLinks } from './_role-nav'
import { HeaderSearchBar } from './_search-bar'
import { styles } from './_styles'
import { useHeader } from './_use-header'

function HeaderContent() {
  const header = useHeader()

  return (
    <Box component="header" sx={styles.header}>
      {/* Top utility bar */}
      <Box sx={styles.topBarWrap}>
        <Box sx={styles.topBarInner}>
          <Typography component="span" sx={styles.tagline}>
            {trans(Lang.header.tagline)}
          </Typography>

          <Box sx={styles.topRight}>
            <Select
              size="small"
              value={header.locale}
              onChange={(e) => header.changeLocale(e.target.value)}
              sx={styles.localeSelect}
              inputProps={{ 'aria-label': 'Language' }}
            >
              {Constants.localeOptions.map((o) => (
                <MenuItem key={o.value} value={o.value}>
                  {trans(o.label)}
                </MenuItem>
              ))}
            </Select>

            {!header.mounted ? null : !header.isLogged ? (
              <Box sx={styles.authLinks}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => header.navigate(routes.register.path)}
                  sx={styles.topLinkBtn}
                >
                  {trans(Lang.register.name)}
                </Box>
                <Box sx={styles.topDivider} />
                <Box
                  component="button"
                  type="button"
                  onClick={() => header.navigate(routes.login.path)}
                  sx={styles.topLinkBtn}
                >
                  {trans(Lang.login.name)}
                </Box>
              </Box>
            ) : !header.isCustomer ? (
              <Box sx={styles.staffAccountGroup}>
                <Typography component="span" sx={styles.staffUserName}>
                  {header.userInfo?.name}
                </Typography>
                <Box
                  component="button"
                  type="button"
                  onClick={header.submitLogout}
                  sx={styles.staffLogoutBtn}
                >
                  {trans(Lang.header.logout)}
                </Box>
              </Box>
            ) : null}
          </Box>
        </Box>
      </Box>

      {/* Main navigation + search bar */}
      <Box sx={styles.mainInner}>
        <Box component={Link} href={routes.home.path} sx={styles.brandLink}>
          <StoreBrandIcon size={28} />
          <Typography variant="h4" sx={styles.brandText}>
            {trans(Lang.header.brand)}
          </Typography>
        </Box>

        {header.showSearchBar && (
          <HeaderSearchBar
            keyword={header.keyword}
            categoryValue={header.selectedCategory}
            categoryOptions={header.categoryOptions}
            onKeywordChange={header.setKeyword}
            onCategoryChange={header.handleCategoryChange}
            onSubmit={header.submitSearch}
          />
        )}

        <Box sx={styles.rightZone}>
          {header.mounted && header.isLogged && <NotificationBell />}

          {header.mounted &&
            header.isLogged &&
            header.isCustomer &&
            header.userInfo && (
              <CustomerHeaderMenu
                user={header.userInfo}
                cartCount={header.cartCount}
                onNavigate={header.navigate}
                onLogout={header.submitLogout}
              />
            )}

          {header.mounted && header.isLogged && !header.isCustomer && (
            <RoleNavLinks
              role={header.userInfo?.role}
              onNavigate={header.navigate}
            />
          )}
        </Box>
      </Box>
    </Box>
  )
}

export default function Header() {
  return (
    <Suspense fallback={<Box component="header" sx={styles.header} />}>
      <HeaderContent />
    </Suspense>
  )
}
