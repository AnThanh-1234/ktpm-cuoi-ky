/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Formats } from 'next-intl'
import { APP_IS_LOGGED, APP_REFRESH_EXPIRES_AT } from '@/shared/constants'
import { TableData } from '@/components/table'
import { IPaginate } from '@/components/pagination'
import { IItemTab } from './interfaces/share.interface'

/**
 * Check if the user is logged in based on the cookie
 * @returns boolean
 */
export const checkIsLogged = () => !!getCookie(APP_IS_LOGGED)

/**
 * ========================================================
 *  START init translator
 * ========================================================
 */
type Translator = (
  key: string,
  values?: Record<string, string | number | Date>,
  formats?: Formats,
) => string

/**
 * The active translator function. It must be provided by calling `set()`
 * with the function returned from `useTranslations()`.
 */
export let translator: Translator | null = null

/**
 * Set global translator function.
 * @param fn - The translation function is obtained from `useTranslations()`.]
 * @returns
 */
export const setTranslator = (fn: Translator) => (translator = fn)

/**
 * Translate a key using the globally registered translator.
 *
 * @param key - The translation key from the i18n JSON files.
 * @param values - Optional placeholder values for interpolation.
 * @param formats - Optional formatting options.
 * @returns The translated string, or the key itself if no translator is set.
 */
export function trans(
  key: string,
  values?: (string | number)[],
  formats?: Formats | undefined,
) {
  try {
    if (!translator) return key

    let obj
    if (values) {
      obj = Object.fromEntries(values.map((value, index) => [index, value]))
    }
    return translator(key, obj, formats) ?? key
  } catch {
    return key
  }
}

/**
 * Get a cookie value by name
 * Returns null on the server, where there are no cookies to read.
 *
 * @param name string | undefined - name of the cookie
 * @returns string | null - value of the cookie if found, otherwise null
 */
export const getCookie = (name?: string) => {
  if (!isBrowser()) return null
  const nameEQ = `${name}=`
  const cookies = document.cookie.split(';')
  for (const cookie of cookies) {
    let c = cookie
    while (c.charAt(0) === ' ') {
      c = c.substring(1, c.length)
    }
    if (c.indexOf(nameEQ) === 0) {
      return c.substring(nameEQ.length, c.length)
    }
  }
  return null
}

/**
 * Check is browser
 */
export const isBrowser = () => typeof document !== 'undefined'

/**
 * Set browser cookie with basic options.
 */
export const setCookie = (
  name: string,
  value: string,
  options: { maxAgeSeconds?: number } = {},
) => {
  if (!isBrowser()) return
  const parts = [`${name}=${value}`, 'path=/']
  if (options.maxAgeSeconds !== undefined) {
    parts.push(`max-age=${options.maxAgeSeconds}`)
  }
  parts.push('SameSite=Lax')
  if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
    parts.push('Secure')
  }
  document.cookie = parts.join('; ')
}

/**
 * Save refresh token expiry timestamp into cookie.
 * @param expiresInSeconds Refresh token lifetime in seconds (as returned by the backend).
 */
export const rememberRefreshTokenExpiry = (expiresInSeconds?: number) => {
  if (!expiresInSeconds || expiresInSeconds <= 0) return
  const expiresAt = Date.now() + expiresInSeconds * 1000
  setCookie(APP_REFRESH_EXPIRES_AT, String(expiresAt), {
    maxAgeSeconds: expiresInSeconds,
  })
}

/**
 * Get stored refresh token expiry timestamp.
 */
export const getRefreshTokenExpiresAt = (): number | null => {
  const value = getCookie(APP_REFRESH_EXPIRES_AT)
  if (!value) return null

  const timestamp = Number(value)
  return Number.isNaN(timestamp) ? null : timestamp
}

/**
 * Get path image. Full URLs / data URLs are kept; relative paths are
 * prefixed with NEXT_PUBLIC_DOMAIN_MEDIA when it is configured.
 */
export const getPathMedia = (path?: string | null): string => {
  if (!path) return ''

  const trimmedPath = path.trim()
  if (!trimmedPath) return ''

  if (
    /^https?:\/\//i.test(trimmedPath) ||
    trimmedPath.startsWith('//') ||
    trimmedPath.startsWith('blob:') ||
    trimmedPath.startsWith('data:')
  ) {
    return trimmedPath
  }

  const domain = process.env.NEXT_PUBLIC_DOMAIN_MEDIA?.trim()
  if (!domain) return trimmedPath

  const normalizedDomain = domain.replace(/\/+$/, '')
  const normalizedPath = trimmedPath.replace(/^\/+/, '')
  return `${normalizedDomain}/${normalizedPath}`
}

/**
 * Deep compare two values (object/array/primitive) to check if they are equal.
 */
export const isObjectEqual = (a: any, b: any): boolean => {
  if (a === b) return true
  if (
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    a === null ||
    b === null
  ) {
    return false
  }

  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  for (const key of keysA) {
    if (!keysB.includes(key)) return false
    if (!isObjectEqual(a[key], b[key])) return false
  }
  return true
}

/**
 * Convert integer to decimal percent
 * Example: 5 → 0.05
 */
export const toPercent = (value: number): number => {
  return value / 100
}

/**
 * Function convert px to rem with base size is 16px
 */
export const pxToRem = (px: number) => `${px / 16}rem`

/**
 * Maximum character length for search inputs.
 */
export const MAX_LENGTH_INPUT_SEARCH = 255

/**
 * Scrolls the page to the very top on the next animation frame
 * requestAnimationFrame ensures it runs after the current render cycle
 */
export const scrollToTop = (behavior: ScrollBehavior = 'smooth') => {
  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, behavior: behavior })
  })
}

/**
 * Scrolls smoothly to the first element marked as an error
 * (`data-error="true"`, set by the Input component when it shows msgError).
 */
export const scrollToError = () => {
  requestAnimationFrame(() => {
    const hasError = document.querySelector('[data-error="true"]')
    if (hasError) {
      hasError.scrollIntoView({ behavior: 'smooth', block: 'center' })
      ;(hasError as HTMLElement).focus()
      return
    }
  })
}

/**
 * Type guard: is the table data a paginated payload.
 */
export const isPaginate = <T>(data: TableData<T>): data is IPaginate<T> => {
  return (
    typeof data === 'object' &&
    data !== null &&
    'data' in data &&
    Array.isArray((data as any).data) &&
    'totalPage' in data
  )
}

/**
 * Recursively finds the label of the menu item that matches the pathname.
 */
export const findActiveLabel = (
  items: IItemTab[],
  pathname: string,
): string | undefined => {
  for (const item of items) {
    if (item.path === pathname) return item.label

    if (item.items?.length) {
      const childLabel = findActiveLabel(item.items, pathname)
      if (childLabel) return childLabel
    }
  }
}

/**
 * Find the option whose value matches a search param.
 */
export const findOption = <T extends { value: any }>(
  options: T[],
  param: string | null,
) => options.find((v) => String(v.value) === param)

/**
 * Format a price in Vietnamese dong: 1250000 → "1.250.000 ₫".
 */
export const formatMoney = (amount: string | number | null | undefined) => {
  const num = Number(amount ?? 0)
  if (!Number.isFinite(num)) return '0 ₫'
  return `${new Intl.NumberFormat('vi-VN').format(num)} ₫`
}

/** Convert MB to Bytes (1 MB = 1024 * 1024 bytes) */
export const mbToBytes = (mb: number): number => {
  if (mb <= 0) return 0
  return mb * 1024 * 1024
}

/** Convert Bytes to MB (1 MB = 1024 * 1024 bytes) */
export const bytesToMb = (bytes: number): number => {
  if (bytes <= 0) return 0
  return bytes / (1024 * 1024)
}

export const capitalizeFirst = (str: string) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * Whether the pathname is the given path or a child of it.
 */
export const isPathActive = (pathname: string, path?: string) => {
  if (!path) return false

  const pathnameSegments = pathname.split('/').filter(Boolean)
  const pathSegments = path.split('/').filter(Boolean)

  // if path: root level (e.g. /orders)
  if (pathSegments.length === 1) {
    return pathnameSegments.length === 1 && pathname === path
  }

  // if nested (e.g. /orders/123)
  return (
    pathnameSegments.length >= pathSegments.length &&
    pathSegments.every((seg, i) => pathnameSegments[i] === seg)
  )
}

/** Keep digits only. */
export function numberOnly(value: string) {
  return value.replace(/\D/g, '')
}

export const isUUID = (uuid: string) => {
  const regex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  return regex.test(uuid)
}

export function isEven(n: number) {
  return n % 2 === 0
}

export function isOdd(n: number) {
  return n % 2 !== 0
}

/**
 * Format an ISO date-time for the given locale (e.g. 28/11/2026, 21:05).
 */
export const formatDateTime = (
  iso: string | null | undefined,
  locale = 'vi',
) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(d)
}
