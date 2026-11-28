/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { routes, routing } from './app/routes'
import {
  APP_IS_LOGGED,
  APP_REFRESH_EXPIRES_AT,
  FIRST_PAGE,
  PAGE_PARAM,
  REDIRECT,
  USER_LANG,
} from './shared/constants'
import { isValidPage } from './shared/validation'

/**
 * Cookie names set (httpOnly) by the BE Identity module.
 * Keep in sync with backend `AuthCookies`.
 */
const APP_TOKEN = 'APP_TOKEN'
const APP_TOKEN_REFRESH = 'APP_TOKEN_REFRESH'

const locales = routing.locales

/**
 * Get the matched route based on the current pathname.
 * Handles locale prefixes by normalizing the path.
 */
const _getMatchedRoute = (pathname: string) => {
  const prefix = locales.find(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`),
  )

  const normalizedPath = prefix
    ? pathname.replace(new RegExp(`^/${prefix}`), '')
    : pathname

  return Object.values(routes).find(
    (r) => r.path === normalizedPath || r.path === normalizedPath + '/',
  )
}

/**
 * Redirect a URL whose `page` query is invalid (0, -1, text, empty) to page 1.
 * @param request - Incoming request.
 * @returns A redirect response, or null when `page` is absent or valid.
 */
const _fixInvalidPage = (request: NextRequest): NextResponse | null => {
  const page = request.nextUrl.searchParams.get(PAGE_PARAM)
  if (page === null || isValidPage(page)) return null

  const url = request.nextUrl.clone()
  url.searchParams.set(PAGE_PARAM, String(FIRST_PAGE))
  return NextResponse.redirect(url)
}

/**
 * Proxy (middleware): page guards by login state + i18n routing.
 * Role checks are NOT done here: the role lives in the (httpOnly) JWT, and
 * authorization is enforced by the backend. The client only hides menus.
 */
export default async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(APP_TOKEN)
  const refreshToken = request.cookies.get(APP_TOKEN_REFRESH)
  const pathname = request.nextUrl.pathname
  const matchedRoute = _getMatchedRoute(pathname)
  // Tell client RSC / prefetch fetches apart from page loads.
  const isDocumentRequest =
    (request.headers.get('sec-fetch-dest') ?? 'document') === 'document'

  // Normalize an invalid `page` typed in the URL before any other redirect
  if (isDocumentRequest) {
    const pageRedirect = _fixInvalidPage(request)
    if (pageRedirect) return pageRedirect
  }

  // Private route + not logged in -> login page (remember where we were)
  if (!accessToken && !refreshToken && matchedRoute?.isPrivate) {
    const loginUrl = new URL(
      `${routes.login.path}?${REDIRECT}=${encodeURIComponent(
        matchedRoute.path + request.nextUrl.search,
      )}`,
      request.url,
    )
    const response = NextResponse.redirect(loginUrl)
    response.cookies.delete(APP_IS_LOGGED)
    response.cookies.delete(APP_REFRESH_EXPIRES_AT)
    return response
  }

  // Logged in but visiting a guest-only route (login/register) -> home
  if ((accessToken || refreshToken) && matchedRoute?.isAuth) {
    return NextResponse.redirect(new URL(routes.home.path, request.url))
  }

  // Locale redirect: logged-in user whose saved language differs from the URL locale.
  if ((accessToken || refreshToken) && isDocumentRequest) {
    const userLang = request.cookies.get(USER_LANG)?.value
    if (userLang && (locales as readonly string[]).includes(userLang)) {
      const segments = pathname.split('/')
      const urlLocaleSeg = segments[1]
      const hasLocalePrefix = (locales as readonly string[]).includes(
        urlLocaleSeg,
      )
      const urlLocale = hasLocalePrefix ? urlLocaleSeg : routing.defaultLocale

      if (urlLocale !== userLang) {
        const stripped = hasLocalePrefix
          ? '/' + segments.slice(2).join('/')
          : pathname
        const isDefault = userLang === routing.defaultLocale
        const normalized = stripped === '' ? '/' : stripped
        const targetPath = isDefault
          ? normalized
          : `/${userLang}${normalized === '/' ? '' : normalized}`
        const redirectResponse = NextResponse.redirect(
          new URL(targetPath + request.nextUrl.search, request.url),
        )
        // Pin NEXT_LOCALE so next-intl's detection doesn't bounce back (redirect loop).
        redirectResponse.cookies.set('NEXT_LOCALE', userLang, {
          path: '/',
          maxAge: 31536000,
        })
        return redirectResponse
      }
    }
  }

  // Stop next-intl from syncing NEXT_LOCALE back to an old locale
  // from a prefixed RSC/prefetch fetch.
  const urlLocale = locales.find(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`),
  )
  if (!isDocumentRequest && urlLocale) {
    request.cookies.set('NEXT_LOCALE', urlLocale)
  }

  // Handle i18n routing using next-intl middleware
  const handleI18nRouting = createMiddleware(routing)
  const response = handleI18nRouting(request)

  // Mirror login state into a JS-readable cookie for client-side checks
  if (accessToken || refreshToken) {
    const forwardedProto = request.headers.get('x-forwarded-proto') || ''
    const isSecureContext =
      request.nextUrl.protocol === 'https:' ||
      forwardedProto.split(',')[0]?.trim() === 'https'
    response.cookies.set(APP_IS_LOGGED, 'true', {
      path: '/',
      httpOnly: false, // allow JS to read the cookie
      secure: isSecureContext,
    })
  } else {
    response.cookies.delete(APP_IS_LOGGED)
    response.cookies.delete(APP_REFRESH_EXPIRES_AT)
    // Clear the saved language once the session is gone so the next
    // anonymous visitor isn't redirected to the previous user's locale.
    response.cookies.delete(USER_LANG)
  }

  return response
}

export const config = {
  // Match all pathnames except API, Next.js internals and files with a dot.
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
}
