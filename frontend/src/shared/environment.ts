/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

const DEFAULT_API = 'http://localhost:5119'

/**
 * Get API service domain from environment.
 * Falls back to the local backend (dotnet run) if not provided.
 */
export function apiUrl(): string {
  const url = process.env.NEXT_PUBLIC_DOMAIN_API || ''
  if (!url) {
    console.warn(
      `NEXT_PUBLIC_DOMAIN_API is not set, using default ${DEFAULT_API}`,
    )
    return DEFAULT_API
  }
  return url
}

/**
 * Get Auth endpoints base: `<api>/auth` (BE Identity module).
 */
export function authUrl(): string {
  return `${apiUrl()}/auth`
}

/**
 * Resolve a relative media path returned by BE (e.g. `/uploads/products/xxx.jpg`)
 * to a full URL against the API host; absolute URLs are returned as-is.
 */
export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url
  const base = apiUrl().replace(/\/+$/, '')
  return `${base}${url.startsWith('/') ? url : `/${url}`}`
}
