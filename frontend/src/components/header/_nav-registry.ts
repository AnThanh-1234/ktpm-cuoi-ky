/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { routes } from '@/app/routes'
import { Lang } from '@/i18n/lang'
import { Role } from '@/shared/shared.enum'
import { ICustomerMenuAction, INavAction } from './_interface'

/**
 * Open/Closed role-to-navigation registry.
 * Add a role or action here without changing header rendering logic.
 */
const ROLE_NAV_REGISTRY: Partial<Record<Role, INavAction[]>> = {
  [Role.ADMIN]: [
    {
      key: 'admin-users',
      labelKey: Lang.header.admin_users,
      path: routes.adminUsers.path,
    },
    {
      key: 'admin-products',
      labelKey: Lang.header.admin_products,
      path: routes.adminProducts.path,
    },
    {
      key: 'admin-orders',
      labelKey: Lang.header.admin_orders,
      path: routes.adminOrders.path,
    },
    {
      key: 'admin-vouchers',
      labelKey: Lang.header.admin_vouchers,
      path: routes.adminVouchers.path,
    },
  ],
  [Role.SELLER]: [
    {
      key: 'seller-products',
      labelKey: Lang.header.seller_products,
      path: routes.sellerProducts.path,
    },
    {
      key: 'seller-orders',
      labelKey: Lang.header.seller_orders,
      path: routes.sellerOrders.path,
    },
  ],
}

export function getRoleNavActions(role?: string): INavAction[] {
  if (!role) return []
  return ROLE_NAV_REGISTRY[role as Role] ?? []
}

/**
 * Customer avatar hover dropdown items (Strategy descriptors).
 */
export const CUSTOMER_AVATAR_MENU_ITEMS: readonly ICustomerMenuAction[] = [
  {
    key: 'profile',
    labelKey: Lang.header.my_profile,
    path: routes.profile.path,
  },
  {
    key: 'orders',
    labelKey: Lang.header.my_purchases,
    path: routes.orders.path,
  },
  {
    key: 'logout',
    labelKey: Lang.header.logout,
    isDanger: true,
  },
] as const

/**
 * Routes that have their own management filters or full-focus auth forms
 * and therefore hide the global storefront search bar.
 */
const SEARCH_BAR_EXCLUDED_PREFIXES = [
  '/seller',
  '/admin',
  '/login',
  '/register',
]

export function shouldShowStorefrontSearch(pathname: string): boolean {
  const normalized = pathname || '/'
  return !SEARCH_BAR_EXCLUDED_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  )
}
