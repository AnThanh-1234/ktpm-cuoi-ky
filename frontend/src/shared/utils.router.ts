/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { ReadonlyURLSearchParams } from 'next/navigation'
import { ILeaveGuard, ISearchParamConfig } from './interfaces/share.interface'
import { checkIsLogged, findOption, trans } from './utils'
import { routes, routing } from '@/app/routes'
import { getStore } from '@/stores/holder'
import { showDialog } from './shared.slice'
import { Lang } from '@/i18n/lang'
import { TypeDialog } from './shared.enum'
import { FIRST_PAGE, PAGE_PARAM } from './constants'
import { isValidPage } from './validation'
import {
  THref,
  TNavigateOptions,
  TPushScreen,
  TRouterPush,
} from './types/share.type'

/* ============================================================
 *  Locale helpers
 * ============================================================ */
/**
 * Remove the leading locale segment from a path. The next-intl router
 * re-adds it, so a prefixed path would become `/ja/ja/...` (404).
 * @param path - Path with optional query, e.g. `/ja/profile?tab=1`.
 * @returns The path without locale, e.g. `/profile?tab=1`.
 */
const _stripLocalePrefix = (path: string): string => {
  for (const locale of routing.locales) {
    const rest = path.slice(locale.length + 1)
    if (path.startsWith(`/${locale}`) && /^([/?#]|$)/.test(rest)) {
      return rest.startsWith('/') ? rest : `/${rest}`
    }
  }
  return path
}

/**
 * Strip the locale prefix from a navigation target, so callers can pass
 * paths taken from `window.location` (e.g. login redirects).
 * @param href - String path or `{ pathname, query }` object.
 * @returns The same href without locale prefix.
 */
const _normalizeHref = (href: THref): THref =>
  typeof href === 'string'
    ? _stripLocalePrefix(href)
    : { ...href, pathname: _stripLocalePrefix(href.pathname) }

/* ============================================================
 *  Global state refs
 * ============================================================ */
export const internalNavRef = { count: 0 }

/* ============================================================
 *  Leave-guard registry
 * ============================================================ */
/** Well-known guard ids so callers can identify the active guard. */
export const LeaveGuardId = {
  Live: 'live',
  Signup: 'signup',
  Profile: 'profile',
  MyRoom: 'my-room',
  GameForm: 'game-form',
  EventForm: 'event-form',
} as const

const leaveGuards = new Map<string, ILeaveGuard>()

/**
 * Suppresses guards for the navigation cascade triggered by a
 * confirmed leave, so teardown `pushScreen` calls don't re-prompt.
 * Re-armed whenever a screen (re)registers a guard.
 */
let guardsSuppressed = false

/**
 * Register a leave guard. Call from a screen (typically via
 * `useDirtyGuard`) and run the returned function to unregister.
 * @param guard - The guard definition.
 * @returns An unregister function for effect cleanup.
 */
export const registerLeaveGuard = (guard: ILeaveGuard) => {
  guardsSuppressed = false
  leaveGuards.set(guard.id, guard)
  return () => {
    leaveGuards.delete(guard.id)
  }
}

/**
 * The highest-priority currently-active guard, or undefined when none
 * apply (or guards are suppressed mid-leave). Lets callers like the
 * header read which guard is active to pick context-specific copy.
 * @returns The active guard, if any.
 */
export const activeLeaveGuard = (): ILeaveGuard | undefined => {
  if (guardsSuppressed) return undefined
  let winner: ILeaveGuard | undefined
  for (const guard of leaveGuards.values()) {
    if (!guard.isActive()) continue
    if (!winner || (guard.priority ?? 0) > (winner.priority ?? 0)) {
      winner = guard
    }
  }
  return winner
}

/**
 * Re-arm guards suppressed by a confirmed leave. For screens that stay
 * mounted after the leave (no re-register), e.g. signup → /signup.
 * @returns void
 */
export const rearmLeaveGuards = () => {
  guardsSuppressed = false
}

/* ============================================================
 *  Navigation guards
 * ============================================================ */
/**
 * Dispatch the common "leave without saving" confirmation dialog.
 * Also used by modals that need a generic close-confirm dialog
 * (showroom edit/arrange modals) so they share copy + styling.
 * @param onConfirm - Callback executed after the user confirms.
 * @param message - Optional override for the default dialog text.
 *                  `title` / `description` / `textLeft` are Lang keys,
 *                  translated at dialog time.
 */
export const showLeaveConfirmDialog = (
  onConfirm: () => void,
  message?: { title?: string; description?: string; textLeft?: string },
) => {
  getStore().dispatch(
    showDialog({
      title: trans(message?.title ?? Lang.message.MSW00002),
      description: trans(message?.description ?? Lang.message.MSW00003),
      onLeft: onConfirm,
      textLeft: trans(Lang.common.proceed),
      textRight: trans(Lang.common.cancel),
      type: TypeDialog.CONFIRM,
    }),
  )
}

/**
 * Run a navigation callback after the active leave guard passes.
 * If a guard is active it prompts with the guard's own copy, unless
 * `skipConfirm` is set and the guard is skippable (hard guards like the
 * live stream always prompt).
 * @param options - Navigation options (e.g. `skipConfirm`).
 * @param proceed - Callback that performs the actual navigation.
 */
const runWithGuards = (
  options: TNavigateOptions | undefined,
  proceed: () => void,
) => {
  const guard = activeLeaveGuard()
  const canSkip = options?.skipConfirm && (guard?.skippable ?? true)

  // If the user is logged out, saving is impossible anyway, so skip the
  // guard unless it explicitly applies to guests (e.g. signup).
  if (!checkIsLogged() && !guard?.appliesWhenLoggedOut) {
    proceed()
    return
  }

  if (guard && !canSkip) {
    showLeaveConfirmDialog(() => {
      // Suppress guards for the leave cascade so teardown navigation
      // doesn't re-prompt, then run the guard's own cleanup.
      guardsSuppressed = true
      guard.onConfirm?.()
      proceed()
    }, guard.message)
    return
  }

  proceed()
}

/**
 * Programmatic helper for destructive actions (logout, language
 * change, account switch, …) that should ask the user to confirm
 * before running whenever a guard is currently active. Uses the
 * same common dialog as `runWithGuards` for visual consistency.
 *  - Active leave guard (live, signup-in-progress, dirty form, …) →
 *    dispatch dialog with caller `message` (or the guard's default copy)
 *    → on confirm, suppress guards for the cascade, run the guard's
 *    cleanup, then `onConfirm`.
 *  - Otherwise → invoke `onConfirm` immediately.
 *  - On cancel → do nothing.
 * @param onConfirm - Action to perform once the user has agreed.
 * @param message - Optional override for the dialog text (Lang keys).
 *                  Useful when the destructive action has a
 *                  distinct intent (e.g. "change language?").
 */
export const requestLeaveConfirm = (
  onConfirm: () => void,
  message?: { title?: string; description?: string; textLeft?: string },
) => {
  // Any active stateful guard (live stream, signup-in-progress, …).
  // Caller `message` wins so the action's own intent (e.g. "change
  // language?") shows; otherwise fall back to the guard's default copy.
  const guard = activeLeaveGuard()

  // If the user is logged out, skip the guard.
  if (!checkIsLogged()) {
    onConfirm()
    return
  }

  if (guard) {
    showLeaveConfirmDialog(() => {
      // Suppress guards for the leave cascade so teardown navigation
      // doesn't re-prompt, then run the guard's own cleanup.
      guardsSuppressed = true
      guard.onConfirm?.()
      onConfirm()
    }, message ?? guard.message)
    return
  }

  onConfirm()
}

/* ============================================================
 *  pushScreen / replaceScreen
 * ============================================================ */

/**
 * Global navigation function. Must be initialized via
 * `setPushScreen(useRouter().push)` once at app bootstrap.
 */
export let pushScreen: TPushScreen = (() => {}) as TPushScreen

/**
 * Register the router's push function as the global `pushScreen`.
 * @param routerPush - The function returned from `useRouter().push`.
 */
export const setPushScreen = (routerPush: TRouterPush) => {
  pushScreen = (href, options) =>
    runWithGuards(options, () => {
      internalNavRef.count++
      routerPush(
        _normalizeHref(href),
        options?.locale ? { locale: options.locale } : undefined,
      )
    })
}

/**
 * Global replace function. Must be initialized via
 * `setReplaceScreen(useRouter().replace)` once at app bootstrap.
 */
export let replaceScreen: TPushScreen = (() => {}) as TPushScreen

/**
 * Register the router's replace function as the global `replaceScreen`.
 * @param routerReplace - The function returned from `useRouter().replace`.
 */
export const setReplaceScreen = (routerReplace: TRouterPush) => {
  replaceScreen = (href, options) =>
    runWithGuards(options, () => routerReplace(_normalizeHref(href)))
}

/**
 * Navigate back to the previous screen within the same origin,
 * or fall back to the home page if the referrer is external or empty.
 */
export const goBack = () => {
  if (internalNavRef.count > 0) {
    internalNavRef.count--
    window.history.back()
  } else {
    pushScreen(routes.home.path)
  }
}

/* ============================================================
 *  Misc navigation helpers
 * ============================================================ */

export const openInNewTab = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer')
}

/* ============================================================
 *  Query params
 * ============================================================ */

/**
 * Register the current URL search params globally so they can be
 * read outside React components.
 * @param params - From `useSearchParams()`.
 */
export const setQueryParams = (params: ReadonlyURLSearchParams) =>
  (getQueryParams = params)
export let getQueryParams: ReadonlyURLSearchParams

/**
 * Parse a URL query string into a state object using the given configs.
 * @param queryString - Raw URL query string.
 * @param prevState - Default state used as the base.
 * @param configs - Field configs describing how each key should be parsed.
 * @returns The next state with parsed values merged in.
 */
export function parseParamsToState<T>(
  queryString: string,
  prevState: T,
  configs: ISearchParamConfig<T>[],
) {
  const params = new URLSearchParams(queryString)
  const nextState = { ...prevState }

  configs.forEach(({ key, type, options }) => {
    const param = params.get(key as string)
    if (param == null) return

    let value: any
    switch (type) {
      case 'string':
        value = param
        break
      case 'number': {
        // Invalid page (0, -1, text, empty) falls back to the first page
        if (key === PAGE_PARAM) {
          value = isValidPage(param) ? Number(param) : FIRST_PAGE
          break
        }
        const num = Number(param)
        if (!Number.isNaN(num)) value = num
        break
      }
      case 'option':
        if (options) value = findOption(options, param)
        break
      case 'array': {
        const values = params.getAll(key as string)
        if (values.length > 0) {
          value = values.map(Number)
        }
        break
      }
    }
    if (value !== undefined) {
      nextState[key] = value
    }
  })

  return nextState
}

/**
 * Serialize a state object back into a URL query string.
 * @param state - The state to serialize.
 * @param configs - Field configs describing how each key should be serialized.
 * @returns The encoded query string (without leading `?`).
 */
export function buildParamsFromState<T>(
  state: T,
  configs: ISearchParamConfig<T>[],
) {
  const params = new URLSearchParams()
  configs.forEach(({ key, type }) => {
    const value: any = state[key]
    const urlKey = key as string
    switch (type) {
      case 'string':
        value?.trim() && params.set(urlKey, value.trim())
        break
      case 'number':
        Number.isFinite(value) && params.set(urlKey, String(value))
        break
      case 'option':
        const optionValue = value?.value
        function isNumber(value: unknown): value is number {
          return typeof value === 'number' && !Number.isNaN(value)
        }
        if (isNumber(optionValue)) {
          optionValue >= 0 && params.set(urlKey, String(optionValue))
        } else if (typeof optionValue === 'string') {
          optionValue && params.set(urlKey, optionValue)
        }
        break
      case 'array':
        if (Array.isArray(value)) {
          ;[...value].sort().forEach((v) => {
            params.append(urlKey, String(v))
          })
        }
        break
    }
  })

  return params.toString()
}
