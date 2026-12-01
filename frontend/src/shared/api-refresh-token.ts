/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import axios, { AxiosError, HttpStatusCode } from 'axios'
import { authUrl } from '@/shared/environment'
import { APP_IS_LOGGED, PathAuthApi, REDIRECT } from '@/shared/constants'
import { setLogged } from '@/shared/shared.slice'
import { setCookie } from '@/shared/utils'
import { routes } from '@/app/routes'
import { pushScreen } from '@/shared/utils.router'

/**
 * Single source of truth for refresh-token logic.
 * Both HTTP (api-client) and Socket layers call `ensureFreshToken()`
 * so only one `/refresh-token` request is in flight at a time and all
 * callers share the same outcome.
 */

type _PendingCaller = {
  resolve: () => void
  reject: (error: unknown) => void
  silent: boolean
}

const _configCommon = {
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
}

const _refreshClient = axios.create({
  baseURL: authUrl(),
  ..._configCommon,
})

const _pending: _PendingCaller[] = []
let _isRefreshing = false

/**
 * Ensure the access token is fresh.
 * Concurrent callers share the same in-flight refresh request.
 *
 * @param opts.silent - When true, do NOT redirect to login if refresh fails.
 *                     Useful for callers that want to handle auth errors themselves.
 * @returns Promise that resolves when refresh succeeds, rejects when it fails.
 */
export const ensureFreshToken = (opts?: {
  silent?: boolean
}): Promise<void> => {
  const silent = opts?.silent ?? false

  return new Promise<void>((resolve, reject) => {
    _pending.push({ resolve, reject, silent })
    if (_isRefreshing) return

    _isRefreshing = true
    _refreshClient
      .get(PathAuthApi.refreshToken)
      .then(() => _drain())
      .catch(async (error) => {
        // Redirect only if at least one caller wants the default behavior
        const shouldRedirect =
          _isUnauthorizedError(error) && _pending.some((p) => !p.silent)
        if (shouldRedirect) {
          await redirectToLogin()
        }
        _drain(error)
      })
      .finally(() => {
        _isRefreshing = false
      })
  })
}

/**
 * Flush every queued caller after the in-flight refresh settles.
 * @param error - When provided, all queued callers are rejected with this
 *                error. When omitted, all callers are resolved.
 */
const _drain = (error?: unknown): void => {
  while (_pending.length) {
    const caller = _pending.shift()
    if (!caller) continue
    if (error) {
      caller.reject(error)
    } else {
      caller.resolve()
    }
  }
}

/**
 * Type guard for axios 401 errors.
 *
 * @param error - The error to inspect.
 * @returns True when the error is an AxiosError with a 401 response.
 */
const _isUnauthorizedError = (error: unknown): error is AxiosError => {
  return (
    axios.isAxiosError(error) &&
    error.response?.status === HttpStatusCode.Unauthorized
  )
}

/**
 * Clear the logged-in flag and push the user to the login page,
 * preserving the current path as a redirect target.
 */
export const redirectToLogin = async (): Promise<void> => {
  const { store } = await import('@/stores')
  store.dispatch(setLogged(false))
  // Drop client flag and ask BE to clear httpOnly session cookies so proxy.ts
  // does not bounce /login right back to / in a redirect loop.
  setCookie(APP_IS_LOGGED, '', { maxAgeSeconds: 0 })
  await _refreshClient.post(PathAuthApi.logout).catch(() => {})

  const currentPath = window.location.pathname + window.location.search
  const loginPath = `${routes.login.path}?${REDIRECT}=${encodeURIComponent(currentPath)}`
  pushScreen(loginPath)
}
