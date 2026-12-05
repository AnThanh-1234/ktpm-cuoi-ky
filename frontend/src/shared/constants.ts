/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { IOptionValue } from './interfaces/share.interface'
import { Lang } from '@/i18n/lang'

/**
 * Min password
 */
export const PASSWORD_LIMIT = 8

// key params redirect
export const REDIRECT = 'redirect'
// Pagination query key and the page used when it is invalid
export const PAGE_PARAM = 'page'
export const FIRST_PAGE = 1
export const PAYLOAD = 'payload'
export const STEP = 'step'
export const KEY = 'key'

// key cookie
export const APP_IS_LOGGED = 'APP_IS_LOGGED'
export const APP_REFRESH_EXPIRES_AT = 'APP_REFRESH_EXPIRES_AT'
// User's preferred language, mirrored from userInfo.language. Read by
// the proxy middleware to redirect mismatched URL locales server-side.
export const USER_LANG = 'USER_LANG'

// Refresh token renewal threshold (1 days)
export const REFRESH_TOKEN_RENEW_THRESHOLD = 1 * 24 * 60 * 60 * 1000

export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

/**
 * Application constants
 */
class Constants {
  static readonly locales = {
    vi: { name: 'vi', pathIcon: '', label: Lang.common.lang.vi },
    en: { name: 'en', pathIcon: '', label: Lang.common.lang.en },
  } as const

  static readonly localeOptions: IOptionValue[] = Object.values(
    Constants.locales,
  ).map((local) => ({ value: local.name, label: local.label }))

  static readonly defaultLocale = Constants.locales.vi
}

/**
 * Authentication API paths (BE: /auth/*)
 */
export const PathAuthApi = {
  login: '/login',
  register: '/register',
  refreshToken: '/refresh-token',
  logout: '/logout',
} as const

/**
 * API paths
 */
export const PathApi = {
  health: '/health',
  profile: '/user/profile',
  language: '/user/language',
  adminUsers: '/admin/users',
  adminUserLock: (id: string) => `/admin/users/${id}/lock`,
  adminUserUnlock: (id: string) => `/admin/users/${id}/unlock`,
  adminProducts: '/admin/products',
  adminProductHide: (id: string) => `/admin/products/${id}/hide`,
  adminProductUnhide: (id: string) => `/admin/products/${id}/unhide`,
  adminProductDelete: (id: string) => `/admin/products/${id}`,
  adminOrders: '/admin/orders',
  adminVouchers: '/admin/vouchers',
  adminVoucher: (code: string) => `/admin/vouchers/${encodeURIComponent(code)}`,
  adminOrderStatus: (id: string) => `/admin/orders/${id}/status`,
  notifications: '/notifications',
  notificationRead: (id: string) => `/notifications/${id}/read`,
  orderCheckout: '/orders/checkout',
  cart: '/cart',
  cartItems: '/cart/items',
  cartItem: (productId: string, variantId?: string | null) =>
    variantId
      ? `/cart/items/${encodeURIComponent(productId)}?variantId=${encodeURIComponent(variantId)}`
      : `/cart/items/${encodeURIComponent(productId)}`,
  orders: '/orders',
  order: (id: string) => `/orders/${id}`,
  orderCancel: (id: string) => `/orders/${id}/cancel`,
  momoCallback: '/payments/momo/callback',
  promotionApply: '/promotions/apply',
  customerVouchers: '/promotions/vouchers',
  savedVouchers: '/promotions/vouchers/saved',
  claimVoucher: '/promotions/vouchers/claim',
  products: '/products',
  product: (id: string) => `/products/${id}`,
  productReviews: (id: string) => `/products/${id}/reviews`,
  adminReview: (id: string) => `/admin/reviews/${id}`,
  categories: '/categories',
  shop: (sellerId: string) => `/shops/${encodeURIComponent(sellerId)}`,
  sellerProducts: '/seller/products',
  sellerProduct: (id: string) => `/seller/products/${id}`,
  sellerProductImages: '/seller/products/images',
  productStock: (id: string) => `/products/${id}/stock`,
  productStockBatch: (id: string) => `/products/${id}/stock/batch`,
  sellerOrders: '/seller/orders',
  sellerOrderStatus: (id: string) => `/seller/orders/${id}/status`,
} as const

export default Constants
