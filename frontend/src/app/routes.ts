/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Lang } from '@/i18n/lang'
import Constants from '@/shared/constants'
import { IRouter } from '@/shared/interfaces/share.interface'
import { createNavigation } from 'next-intl/navigation'
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: Object.keys(Constants.locales),
  localePrefix: 'as-needed',
  // Used when no locale matches
  defaultLocale: Constants.defaultLocale.name,
  localeDetection: true,
})

// Lightweight wrappers around Next.js' navigation
// APIs that consider the routing configuration
export const { Link, usePathname, useRouter } = createNavigation(routing)

// Helper function to create a route with default values
function createRoute(route: Partial<IRouter>): IRouter {
  return {
    name: route.name || '',
    path: route.path || '/',
    isPrivate: route.isPrivate ?? false,
    isAuth: route.isAuth ?? false,
    roles: route.roles,
  }
}

export const routes: { [key: string]: IRouter } = {
  register: createRoute({
    name: Lang.register.name,
    path: '/register',
    isAuth: true,
  }),
  login: createRoute({
    name: Lang.login.name,
    path: '/login',
    isAuth: true,
  }),
  home: createRoute({
    name: Lang.home.name,
    path: '/',
  }),
  cart: createRoute({
    name: Lang.cart.title,
    path: '/cart',
    isPrivate: true,
    roles: ['Customer'],
  }),
  vouchers: createRoute({
    name: Lang.wallet.title,
    path: '/vouchers',
    isPrivate: true,
    roles: ['Customer'],
  }),
  checkout: createRoute({
    name: Lang.checkout.name,
    path: '/checkout',
    isPrivate: true,
    roles: ['Customer'],
  }),
  orders: createRoute({
    name: Lang.orders.name,
    path: '/orders',
    isPrivate: true,
    roles: ['Customer'],
  }),
  profile: createRoute({
    name: Lang.profile.name,
    path: '/profile',
    isPrivate: true,
    roles: ['Customer'],
  }),
  // Seller: quản lý sản phẩm của chính mình
  sellerProducts: createRoute({
    name: Lang.seller_products.name,
    path: '/seller/products',
    isPrivate: true,
    roles: ['Seller'],
  }),
  // Seller: xem và cập nhật trạng thái đơn có sản phẩm của shop mình
  sellerOrders: createRoute({
    name: Lang.seller_orders.name,
    path: '/seller/orders',
    isPrivate: true,
    roles: ['Seller'],
  }),
  // Admin: chỉ vai trò Admin (FE chỉ ẩn/hiện và chặn render; BE mới là nơi kiểm quyền thật)
  adminUsers: createRoute({
    name: Lang.admin_users.name,
    path: '/admin/users',
    isPrivate: true,
    roles: ['Admin'],
  }),
  adminProducts: createRoute({
    name: Lang.admin_products.name,
    path: '/admin/products',
    isPrivate: true,
    roles: ['Admin'],
  }),
  adminOrders: createRoute({
    name: Lang.admin_orders.name,
    path: '/admin/orders',
    isPrivate: true,
    roles: ['Admin'],
  }),
  adminVouchers: createRoute({
    name: Lang.admin_vouchers.name,
    path: '/admin/vouchers',
    isPrivate: true,
    roles: ['Admin'],
  }),
  notFound: createRoute({
    name: 'NotFound',
    path: '/404',
  }),
  forbidden: createRoute({
    name: 'Forbidden',
    path: '/403',
  }),
  internalServerError: createRoute({
    name: 'InternalServerError',
    path: '/500',
  }),
  badGateway: createRoute({
    name: 'BadGateway',
    path: '/502',
  }),
}
