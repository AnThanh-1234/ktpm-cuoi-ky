/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import axios, { AxiosError, HttpStatusCode } from 'axios'
import { Lang } from '@/i18n/lang'
import { trans } from './utils'
import { IBaseResponse } from './interfaces/api.interface'

/**
 * Resolve API param keys to translated labels via Lang.items.
 * If a key exists in Lang.items, use the translated value;
 * otherwise fall back to the raw API key.
 */
function _resolveParams(params: string[]): string[] {
  return params.map((key) => {
    const langKey = key as keyof typeof Lang.items
    if (Lang.items[langKey]) {
      return trans(Lang.items[langKey])
    }
    return key
  })
}

/**
 * Field error mapper interface
 */
export interface FieldErrorMapper {
  [fieldName: string]: {
    setter: (error: any) => any
    labels?: string[]
  }
}

/**
 * Handle API errors and map them to form fields
 *
 * @param error AxiosError<IBaseResponse>
 * @param fieldMap FieldErrorMapper - Maps field names to setters and labels
 * @param dispatch Redux dispatch function
 */
export async function handleUnprocessableErrors(
  error: unknown,
  fieldMap: FieldErrorMapper,
  dispatch: (action: any) => void,
): Promise<boolean> {
  let hashError = false
  // Validate error is a valid object before processing
  if (!error || typeof error !== 'object') {
    return hashError
  }

  const axiosError = error as AxiosError<IBaseResponse>
  // Early exit if no response or message data
  if (!axiosError.response?.data?.message) {
    return hashError
  }
  // Only handle 422 Unprocessable Entity errors
  if (axiosError.status !== HttpStatusCode.UnprocessableEntity) {
    return hashError
  }

  const messages = axiosError.response.data.message
  // Message must be an object (field map format)
  if (typeof messages !== 'object' || messages === null) {
    return hashError
  }

  // Process each field error from the API response
  for (const field of Object.keys(messages)) {
    const fieldConfig = fieldMap[field]
    if (!fieldConfig) continue

    const messageData = messages[field]
    if (!messageData || typeof messageData !== 'object') continue

    const nestedKeys = Object.keys(messageData)
    // Detect array-type errors: if keys are numeric, treat as array of errors
    const isArrayError = nestedKeys.length > 0 && !isNaN(Number(nestedKeys[0]))

    if (isArrayError) {
      const arrayErrors: string[] = []

      const arrayMessageData = messageData as unknown as Record<
        string,
        Record<string, { code: string; param?: string[]; message?: string }>
      >

      // Build error messages for each array element
      for (const indexKey of nestedKeys) {
        const nestedMsgData = arrayMessageData[indexKey]
        if (!nestedMsgData) continue

        const fieldErrors = Object.values(nestedMsgData)
        if (fieldErrors.length === 0) continue

        const firstFieldError = fieldErrors[0]
        if (!firstFieldError || !firstFieldError.code) continue

        const code = firstFieldError.code as keyof typeof Lang.message
        if (!code) continue

        const errorParams = firstFieldError.param || fieldConfig.labels || []
        const errorMessage = trans(
          Lang.message[code],
          _resolveParams(errorParams as string[]),
        )
        arrayErrors[Number(indexKey)] = errorMessage
      }

      dispatch(fieldConfig.setter(arrayErrors))
      continue
    }

    // Handle scalar field errors
    const code = messageData.code as keyof typeof Lang.message
    if (!code) continue

    const rawParams = messageData.param || []
    const errorParams =
      rawParams.length > 0
        ? // Field name or its index (value.0) -> use the module label
          // Anything else is real BE data (a limit) -> keep as-is
          rawParams.map((p) =>
            p === field || p.startsWith(field + '.')
              ? (fieldConfig.labels?.[0] ?? p)
              : p,
          )
        : // No param from BE at all -> fall back to the field's static labels
          fieldConfig.labels || []
    const translatedMessage = trans(
      Lang.message[code],
      _resolveParams(errorParams as string[]),
    )
    // Fall back to server's raw message when code has no translation entry
    const errorMessage =
      translatedMessage && translatedMessage !== Lang.message[code]
        ? translatedMessage
        : messageData.message

    const actionOrVoid = fieldConfig.setter(errorMessage)
    if (actionOrVoid !== undefined) {
      dispatch(actionOrVoid)
    }

    // Mark that at least one field error was successfully
    // processed and dispatched
    hashError = true
  }
  return hashError
}

/**
 * Get a translated error message from an unknown error.
 *
 * This is a backward-compatible helper used by legacy UI code that only needs
 * a displayable string. Internally it relies on `parseApiError` to normalize
 * the backend response and then returns only the `message` field.
 *
 * @param error - Unknown error thrown by API / axios / runtime
 * @returns Localized human-readable error message
 */
export function extractErrorMessage(error: unknown): string {
  return parseApiError(error).message
}

/**
 * Extract the standardized error code from an unknown error.
 *
 * Useful for business logic handling such as:
 * - auth handling (TOKEN_EXPIRED → logout)
 * - conditional UI
 * - analytics / logging / Sentry grouping
 *
 * @param error - Unknown error thrown by API / axios / runtime
 * @returns Normalized backend error code
 */
export function extractErrorCode(error: unknown): string {
  return parseApiError(error).code
}

/**
 * Extract the standardized error code from an unknown error.
 *
 * Useful for business logic handling such as:
 * - auth handling (TOKEN_EXPIRED → logout)
 * - conditional UI
 * - analytics / logging / Sentry grouping
 *
 * @param error - Unknown error thrown by API / axios / runtime
 * @returns Normalized backend error code
 */
export function extractErrorPrams(error: unknown): any[] {
  return parseApiError(error).params
}

/**
 * Normalize an unknown API error into a consistent `{ code, message }` structure.
 *
 * Supported backend response formats:
 *
 * 1) Raw string message { message: "Something went wrong" }
 *
 * 2) Validation error (422)
 *    {
 *      message: {
 *        email: { code: "MSE00001", message: "", param: [] }
 *        password: { code: "MSE00001", message: "", param: [] }
 *      }
 *    }
 *
 * 3) Business error (400 / 409)
 *    {
 *      message: {
 *        code: "MSE00028",
 *        message: "You’ve requested too many times. Please try again in 1 minutes.",
 *        param: []
 *      }
 *    }
 *
 * Fallback behavior:
 * - If the error shape is unknown → return default localized error (MSE00016)
 * - If backend returns plain text → code becomes "UNKNOWN"
 *
 * This function acts as the single source of truth for transforming backend
 * errors into frontend-usable data.
 *
 * @param error - Unknown error thrown by API / axios / runtime
 * @returns Normalized error object containing `code` and localized `message`
 */
export function parseApiError(error: unknown) {
  const defaultCode = 'MSE00016'
  if (!error || typeof error !== 'object') {
    return {
      code: defaultCode,
      message: trans(Lang.message[defaultCode]),
    }
  }

  const axiosError = error as AxiosError<IBaseResponse>
  const message = axiosError.response?.data?.message

  // ===== CASE: message
  if (typeof message === 'string') {
    return { code: 'UNKNOWN', message, params: [] }
  }

  // ===== CASE: message object (422 validate)
  if (typeof message === 'object' && message !== null) {
    // Not every key is an error entry: `ApiException.fieldError` spreads an
    // extra payload (e.g. `data` for MSE00176) into the same object, and it
    // can come first. Pick the first value that actually carries a `code`.
    const firstError = Object.values(message).find(
      (value) => !!value && typeof value === 'object' && 'code' in value,
    )

    if (firstError && typeof firstError === 'object' && 'code' in firstError) {
      const code = String(firstError.code)
      const msg = Lang.message[code as keyof typeof Lang.message]

      const params = (firstError as any).param ?? []
      const resolvedParams = _resolveParams(params)
      return {
        code,
        params,
        message: msg ? trans(msg, resolvedParams) : firstError.message,
      }
    }

    // ===== CASE: 400 / 409
    if ('code' in message) {
      const code = String((message as any).code)
      const msg = Lang.message[code as keyof typeof Lang.message]

      const params = (message as any).param ?? []
      const resolvedParams = _resolveParams(params)
      return {
        code,
        params,
        message: msg ? trans(msg, resolvedParams) : (message as any).message,
      }
    }
  }

  return {
    code: defaultCode,
    message: trans(Lang.message[defaultCode]),
    params: [],
  }
}

/**
 * Check error
 * @param error
 * @returns
 */
export function isUnprocessableEntityError(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    error.status == HttpStatusCode.UnprocessableEntity
  )
}

/**
 * Check error
 * @param error
 * @returns
 */
export function isNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.status == HttpStatusCode.NotFound
}
