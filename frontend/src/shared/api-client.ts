/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  HttpStatusCode,
} from 'axios'
import { resetLoading, showDialog } from '@/shared/shared.slice'
import { Lang } from '@/i18n/lang'
import { routes } from '@/app/routes'
import { getCookie, trans } from './utils'
import Constants from './constants'
import { replaceScreen } from '@/shared/utils.router'
import { extractErrorMessage } from './error-handler'
import { IBaseResponse } from './interfaces/api.interface'
import { TypeDialog } from './shared.enum'
import { apiUrl, authUrl } from './environment'
import { getStore } from '@/stores/holder'
import { ensureFreshToken, redirectToLogin } from './api-refresh-token'

/**
 * If true, disables automatic redirect on 401 errors.
 * The caller is responsible for handling auth errors manually.
 */
declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuthRedirect?: boolean
    skipCancel?: boolean

    // skip handle common error
    skipHandleBadRequest?: boolean
    skipHandleNotFound?: boolean
    skipHandleForbidden?: boolean
    skipHandleBadGateway?: boolean
    skipHandleTimeout?: boolean
    // Suppress the global error dialog + 500-page redirect for 500 (and
    // any otherwise-unhandled status). For best-effort/background calls
    // that must fail silently.
    skipHandleServerError?: boolean
  }
}

const configCommon = {
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
}

const TOKEN_EXPIRED_CODE = 'MSE00037'
const USER_DEACTIVATE_CODE = 'MSE00087'

/**
 * Map to store active AbortControllers for request cancellation.
 * Key: request key (URL + method + serialized params)
 * Value: AbortController instance
 */
const _activeRequests = new Map<string, AbortController>()

/**
 * Generate a unique key for a request based on URL, method, and params.
 * This key is used to identify duplicate requests that should be cancelled.
 *
 * @param config - Axios request configuration
 * @returns Unique string key for the request
 */
const _generateRequestKey = (config: AxiosRequestConfig): string => {
  const { url, method = 'get', params, data } = config

  // Serialize params and data to create unique key
  // Different params/data will result in different keys
  const paramsStr = params ? JSON.stringify(params) : ''
  const dataStr = data ? JSON.stringify(data) : ''

  const key = `${method?.toUpperCase()}_${url}_${paramsStr}_${dataStr}`
  return key
}

/**
 * Current UI locale: first URL segment when it is a supported locale,
 * otherwise the NEXT_LOCALE cookie, otherwise the default locale.
 */
const _currentLocale = (): string => {
  if (typeof window === 'undefined') return Constants.defaultLocale.name
  const supported = Object.keys(Constants.locales)
  const seg = window.location.pathname.split('/')[1]
  if (supported.includes(seg)) return seg
  const cookie = getCookie('NEXT_LOCALE')
  return cookie && supported.includes(cookie)
    ? cookie
    : Constants.defaultLocale.name
}

/**
 * Create an axios client with shared interceptors.
 *
 * @param baseURL - Optional base URL for the axios instance.
 * @returns Configured axios instance.
 */
function createApiClient(baseURL?: string): AxiosInstance {
  const instance = axios.create({
    baseURL,
    ...configCommon,
  })

  /** ===== Request Interceptor ===== */
  instance.interceptors.request.use(
    async (req) => {
      // Tell the BE which language to use for error/success messages.
      req.headers.set('Accept-Language', _currentLocale())

      // Skip cancel/dedup logic if skipCancel is true
      if (req.skipCancel) {
        return req
      }

      // Generate unique key for this request
      const requestKey = _generateRequestKey(req)

      // Cancel previous request with the same key if exists
      const _existingController = _activeRequests.get(requestKey)
      if (_existingController) {
        _existingController.abort()
        _activeRequests.delete(requestKey)
      }

      // Create new AbortController for this request
      const abortController = new AbortController()
      _activeRequests.set(requestKey, abortController)

      // Attach signal to request
      req.signal = abortController.signal
      return req
    },
    (err) => Promise.reject(err),
  )

  /** ===== Response Interceptor ===== */
  instance.interceptors.response.use(
    (res) => {
      // Clean up request from active requests map on success
      const requestKey = _generateRequestKey(res.config)
      _activeRequests.delete(requestKey)
      return res.data
    },
    async (err: AxiosError<IBaseResponse>) => {
      // Clean up request from active requests map on error
      const orgRequest = err.config
      if (orgRequest) {
        const requestKey = _generateRequestKey(orgRequest)
        _activeRequests.delete(requestKey)
      }

      // Ignore errors from cancelled requests
      if (axios.isCancel(err) || err.code === 'ERR_CANCELED') {
        return Promise.resolve({ data: null })
      }

      const isSkipHandleTimeout = orgRequest?.skipHandleTimeout
      const skipHandleBadRequest = orgRequest?.skipHandleBadRequest || false
      const skipHandleNotFound = orgRequest?.skipHandleNotFound || false
      const skipHandleForbidden = orgRequest?.skipHandleForbidden || false
      const skipHandleBadGateway = orgRequest?.skipHandleBadGateway || false
      const skipHandleServerError = orgRequest?.skipHandleServerError || false

      if (_isNetworkError(err)) {
        if (isSkipHandleTimeout)
          return Promise.reject({
            ...err,
            status: HttpStatusCode.GatewayTimeout,
            ...{
              response: { data: { message: { system: { code: 'MSE00026' } } } },
            },
          })
        return _handleDialogError(trans(Lang.message.MSE00026))
      }

      if (_isTimeoutError(err)) {
        if (isSkipHandleTimeout)
          return Promise.reject({
            ...err,
            status: HttpStatusCode.GatewayTimeout,
            ...{
              response: { data: { message: { system: { code: 'MSE00034' } } } },
            },
          })
        return _handleDialogError(trans(Lang.message.MSE00034))
      }

      const res = err.response
      if (!res) {
        if (isSkipHandleTimeout)
          return Promise.reject({
            ...err,
            status: HttpStatusCode.GatewayTimeout,
            ...{
              response: { data: { message: { system: { code: 'MSE00016' } } } },
            },
          })
        return _handleDialogError(trans(Lang.message.MSE00016))
      }

      // === Handle response error ===
      const { status } = res
      switch (status) {
        case HttpStatusCode.Unauthorized: {
          const retryResponse = await _handleUnauthorized(err, instance)
          if (retryResponse) return retryResponse
          break
        }

        case HttpStatusCode.BadRequest:
        case HttpStatusCode.Conflict:
          if (!skipHandleBadRequest) {
            _handleDialogError(extractErrorMessage(err))
          }
          return Promise.reject(err)

        case HttpStatusCode.UnprocessableEntity:
          // Let the calling code handle validation errors
          break

        case HttpStatusCode.Forbidden:
          if (skipHandleForbidden) {
            return Promise.reject(err)
          }

          getStore().dispatch(resetLoading())
          // redirect to the 403 (app/[locale]/403/page.tsx)
          replaceScreen(routes.forbidden.path, { skipConfirm: true })
          break

        case HttpStatusCode.NotFound: {
          if (skipHandleNotFound) {
            return Promise.reject(err)
          }

          getStore().dispatch(resetLoading())

          // Only GET redirects to the 404 page; other methods show a dialog
          const method = orgRequest?.method?.toUpperCase()
          if (method && method !== 'GET') {
            getStore().dispatch(
              showDialog({
                title: 'Error',
                description: extractErrorMessage(err),
                type: TypeDialog.ERROR,
              }),
            )
            break
          }

          // redirect to the nearest not-found.tsx (app/[locale]/not-found.tsx)
          replaceScreen(routes.notFound.path, { skipConfirm: true })
          break
        }

        case HttpStatusCode.BadGateway:
        case HttpStatusCode.ServiceUnavailable:
        case HttpStatusCode.GatewayTimeout:
          if (skipHandleBadGateway) {
            return Promise.reject(err)
          }

          getStore().dispatch(resetLoading())
          // redirect to the 502/503/504 (app/[locale]/502/page.tsx)
          replaceScreen(routes.badGateway.path, { skipConfirm: true })
          break

        case HttpStatusCode.InternalServerError:
        default:
          if (skipHandleServerError) {
            return Promise.reject(err)
          }

          getStore().dispatch(resetLoading())
          getStore().dispatch(
            showDialog({
              title: 'Error',
              description: extractErrorMessage(err),
              type: TypeDialog.ERROR,
              closeAsLeftAction: true,
              // redirect to the 500 (app/[locale]/500/page.tsx)
              onLeft: () =>
                replaceScreen(routes.internalServerError.path, {
                  skipConfirm: true,
                }),
            }),
          )
          break
      }

      return Promise.reject(err)
    },
  )

  return instance
}

/**
 * Show dialog error globally and reject current promise.
 *
 * @param message - Translation key for the error dialog.
 * @returns Promise rejection to stop current request.
 */
const _handleDialogError = async (message: string) => {
  getStore().dispatch(
    showDialog({
      title: trans(Lang.common.error),
      description: message,
      type: TypeDialog.ERROR,
    }),
  )
  return Promise.reject(new Error(message))
}

/**
 * Detect network connection errors (e.g. offline, DNS failure).
 *
 * @param error - Axios error thrown by the request.
 * @returns True if the error is caused by a network connection issue.
 */
const _isNetworkError = (error: AxiosError): boolean => {
  return error.message === 'Network Error'
}

/**
 * Detect timeout errors (request timeout or gateway timeout response).
 *
 * @param error - Axios error thrown by the request.
 * @returns True if the error is timeout related.
 */
const _isTimeoutError = (error: AxiosError): boolean => {
  const msg = error.message
  const isTimeout = msg?.includes('timeout of ')
  const isGatewayTimeout =
    error.response?.status === HttpStatusCode.GatewayTimeout

  return Boolean(isTimeout) || isGatewayTimeout
}

/**
 * Handle 401 errors caused by expired token.
 * Queue requests until refresh succeeds, then retry them automatically.
 *
 * @param error - Axios error captured by the interceptor.
 * @param instance - Current axios instance to retry the request.
 * @returns Promise of the retried request or null if not handled.
 */
type _AxiosRequestConfigWithRetry = AxiosRequestConfig & { _retry?: boolean }
const _handleUnauthorized = async (
  e: AxiosError<IBaseResponse>,
  instance: AxiosInstance,
) => {
  const orgRequest = e.config as _AxiosRequestConfigWithRetry | undefined
  if (!orgRequest || orgRequest._retry) {
    return null
  }

  if (!_isTokenExpiredError(e)) {
    // If the API requests exclude domain authentication,
    // there's no need to return to the home screen.
    const isApiAuth = e.config?.baseURL == authUrl()

    // Check if the user has been deactivated.
    if (_isUserDeactivatedError(e)) {
      if (!isApiAuth) await redirectToLogin()
      return _handleDialogError(trans(Lang.message.MSE00087))
    }

    if (!orgRequest.skipAuthRedirect) {
      if (!isApiAuth) await redirectToLogin()
      return _handleDialogError(
        trans(Lang.message.MSE00037, [trans(Lang.common.login)]),
      )
    }
    return
  }

  orgRequest._retry = true
  // Remove old cancel token so that the request
  // interceptor can attach a new one
  delete (orgRequest as any).cancelToken

  // If `ensureFreshToken` rejects, this async function rejects with the same
  // error (the await re-throws). No try/catch needed — the response
  // interceptor will then reject the original `instance(orgRequest)` promise.
  await ensureFreshToken({ silent: orgRequest.skipAuthRedirect })
  return instance(orgRequest)
}

/**
 * Check whether the API response indicates token expiration.
 *
 * @param error - Axios error to inspect.
 * @returns True if the API responded with token-expired code.
 */
const _isTokenExpiredError = (error: AxiosError<IBaseResponse>): boolean => {
  const message = error.response?.data?.message
  if (!message || typeof message !== 'object') {
    return false
  }
  const tokenError = (message as Record<string, { code?: string }>).token
  return tokenError?.code === TOKEN_EXPIRED_CODE
}

/**
 * Check whether the API response indicates token expiration.
 *
 * @param error - Axios error to inspect.
 * @returns True if the API responded with token-expired code.
 */
const _isUserDeactivatedError = (error: AxiosError<IBaseResponse>): boolean => {
  const message = error.response?.data?.message
  if (!message || typeof message !== 'object') {
    return false
  }
  const tokenError = (message as Record<string, { code?: string }>).user
  return tokenError?.code === USER_DEACTIVATE_CODE
}

/**
 * Cancel all active requests.
 * Useful for cleanup when component unmounts or user navigates away.
 *
 * @returns void
 */
export const cancelAllRequests = (): void => {
  _activeRequests.forEach((controller) => {
    controller.abort('All requests cancelled')
  })
  _activeRequests.clear()
}

/**
 * Cancel a specific request by its key.
 * Useful for cancelling a specific API call manually.
 *
 * @param requestKey - The request key to cancel
 * @returns void
 */
export const cancelRequest = (requestKey: string): void => {
  const controller = _activeRequests.get(requestKey)
  if (controller) {
    controller.abort('Request cancelled manually')
    _activeRequests.delete(requestKey)
  }
}

/** ============================
 *  Export Clients
 * ============================ */
export const apiClient = createApiClient(apiUrl())
export const apiAuthClient = createApiClient(authUrl())

export default apiClient
