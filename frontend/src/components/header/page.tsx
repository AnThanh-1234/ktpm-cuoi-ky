/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, MenuItem, Select, Typography } from '@mui/material'
import { Link, routes } from '@/app/routes'
import Constants from '@/shared/constants'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { pushScreen } from '@/shared/utils.router'
import { Button } from '@/components/buttons'
import NotificationBell from '@/components/notification-bell'
import { styles, useHeader } from '.'

export default function Header() {
  const header = useHeader()

  return (
    <Box component="header" sx={styles.header}>
      <Box sx={styles.inner}>
        <Link href={routes.home.path} style={{ textDecoration: 'none' }}>
          <Typography variant="h4" sx={styles.brand}>
            {trans(Lang.header.brand)}
          </Typography>
        </Link>

        <Box sx={styles.actions}>
          <Select
            size="small"
            value={header.locale}
            onChange={(e) => header.changeLocale(e.target.value)}
            sx={styles.locale}
          >
            {Constants.localeOptions.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {trans(o.label)}
              </MenuItem>
            ))}
          </Select>

          {!header.mounted ? null : header.isLogged ? (
            <>
              {header.isAdmin && (
                <Button
                  type="ghost"
                  size="small"
                  onClick={() => pushScreen(routes.adminUsers.path)}
                >
                  {trans(Lang.header.admin_users)}
                </Button>
              )}
              {header.isAdmin && (
                <>
                  <Button
                    type="ghost"
                    size="small"
                    onClick={() => pushScreen(routes.adminProducts.path)}
                  >
                    {trans(Lang.header.admin_products)}
                  </Button>
                  <Button
                    type="ghost"
                    size="small"
                    onClick={() => pushScreen(routes.adminOrders.path)}
                  >
                    {trans(Lang.header.admin_orders)}
                  </Button>
                </>
              )}
              {header.isSeller && (
                <>
                  <Button
                    type="ghost"
                    size="small"
                    onClick={() => pushScreen(routes.sellerProducts.path)}
                  >
                    {trans(Lang.header.seller_products)}
                  </Button>
                  <Button
                    type="ghost"
                    size="small"
                    onClick={() => pushScreen(routes.sellerOrders.path)}
                  >
                    {trans(Lang.header.seller_orders)}
                  </Button>
                </>
              )}
              {header.isCustomer && (
                <Button
                  type="ghost"
                  size="small"
                  onClick={() => pushScreen(routes.orders.path)}
                >
                  {trans(Lang.header.orders)}
                </Button>
              )}
              <NotificationBell />
              {header.isCustomer && (
                <Button
                  type="ghost"
                  size="small"
                  onClick={() => pushScreen(routes.cart.path)}
                >
                  {trans(Lang.cart.title)}
                </Button>
              )}
              {header.isCustomer && (
                <Button
                  type="ghost"
                  size="small"
                  onClick={() => pushScreen(routes.checkout.path)}
                >
                  {trans(Lang.checkout.name)}
                </Button>
              )}
              <Typography variant="t2" sx={styles.userName}>
                {header.userInfo?.name}
              </Typography>
              <Button
                type="secondary"
                size="small"
                onClick={header.submitLogout}
              >
                {trans(Lang.header.logout)}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="secondary"
                size="small"
                onClick={() => pushScreen(routes.login.path)}
              >
                {trans(Lang.login.name)}
              </Button>
              <Button
                size="small"
                onClick={() => pushScreen(routes.register.path)}
              >
                {trans(Lang.register.name)}
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Box>
  )
}
