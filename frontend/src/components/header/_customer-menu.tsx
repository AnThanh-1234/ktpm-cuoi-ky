/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { ReactNode, useState } from 'react'
import { routes } from '@/app/routes'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { CartIcon, LogoutIcon, OrderListIcon, UserProfileIcon } from './_icons'
import { ICustomerMenuAction, ICustomerMenuProps } from './_interface'
import { CUSTOMER_AVATAR_MENU_ITEMS } from './_nav-registry'
import { styles } from './_styles'

const MENU_ICON_MAP: Record<ICustomerMenuAction['key'], ReactNode> = {
  profile: <UserProfileIcon size={16} />,
  orders: <OrderListIcon size={16} />,
  logout: <LogoutIcon size={16} />,
}

/**
 * Customer-only Header controls: Cart icon with badge + User Avatar with hover dropdown.
 * - Clicking Avatar navigates directly to /profile.
 * - Hovering Avatar opens the dropdown with Profile, My Purchases, and Log out.
 */
export function CustomerHeaderMenu({
  user,
  cartCount,
  onNavigate,
  onLogout,
}: ICustomerMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const initial = user.name?.trim().charAt(0).toUpperCase() || 'U'

  const handleMenuItemClick = (item: ICustomerMenuAction) => {
    setMenuOpen(false)
    if (item.key === 'logout') {
      onLogout()
      return
    }
    if (item.path) {
      onNavigate(item.path)
    }
  }

  return (
    <Box sx={styles.customerControls}>
      {/* Shopping Cart icon button */}
      <Box
        component="button"
        type="button"
        onClick={() => onNavigate(routes.cart.path)}
        aria-label={trans(Lang.cart.title)}
        title={trans(Lang.cart.title)}
        data-testid="header-cart-btn"
        sx={styles.cartButton}
      >
        <CartIcon size={24} />
        {cartCount > 0 && (
          <Box component="span" sx={styles.cartBadge}>
            {cartCount > 99 ? '99+' : cartCount}
          </Box>
        )}
      </Box>

      {/* Customer Avatar + Hover Dropdown */}
      <Box
        sx={styles.avatarMenuWrap}
        onMouseEnter={() => setMenuOpen(true)}
        onMouseLeave={() => setMenuOpen(false)}
      >
        <Box
          component="button"
          type="button"
          onClick={() => onNavigate(routes.profile.path)}
          data-testid="header-avatar-btn"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          sx={styles.avatarTrigger}
        >
          <Box component="span" sx={styles.avatarCircle}>
            {initial}
          </Box>
          <Typography component="span" variant="c3" sx={styles.avatarName}>
            {user.name}
          </Typography>
        </Box>

        <Box
          role="menu"
          data-testid="header-avatar-dropdown"
          sx={[
            styles.avatarDropdownBridge,
            menuOpen && styles.avatarDropdownOpen,
          ]}
        >
          <Box sx={styles.avatarDropdownCard}>
            <Box sx={styles.avatarDropdownHeader}>
              <Typography variant="c2" sx={styles.dropdownUserName}>
                {user.name}
              </Typography>
              <Typography variant="c4" sx={styles.dropdownUserEmail}>
                {user.email}
              </Typography>
            </Box>

            <Box sx={styles.dropdownList}>
              {CUSTOMER_AVATAR_MENU_ITEMS.map((item) => (
                <Box
                  key={item.key}
                  component="button"
                  type="button"
                  role="menuitem"
                  onClick={() => handleMenuItemClick(item)}
                  sx={[
                    styles.dropdownItem,
                    Boolean(item.isDanger) && styles.dropdownItemDanger,
                  ]}
                >
                  <Box component="span" sx={styles.dropdownItemIcon}>
                    {MENU_ICON_MAP[item.key]}
                  </Box>
                  <span>{trans(item.labelKey)}</span>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
