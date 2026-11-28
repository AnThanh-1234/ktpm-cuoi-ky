/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { useEffect, useRef } from 'react'
import { ISearchParamConfig } from '@/shared/interfaces/share.interface'
import { buildParamsFromState, parseParamsToState } from '@/shared/utils.router'

/**
 * Re-syncs form search state when the URL is changed externally
 * (menu click on the same page, browser back/forward).
 * URL changes made by the screen itself are ignored.
 *
 * @param props - Current query string, form state, defaults, param configs, ready flag and sync callback
 * @returns void
 */
export function useSyncSearchParams<T>({
  queryString,
  formSearch,
  defaultFormSearch,
  configs,
  isReady,
  onSync,
}: SyncSearchParamsProps<T>) {
  // Query strings the screen has replaced but the URL does not reflect yet
  const pendingRef = useRef<string[]>([])

  // Keyed by string so non-memoized formSearch objects don't re-trigger
  const built = buildParamsFromState(formSearch, configs)

  // Mirrors the screen's own router.replace (fires under the same condition)
  useEffect(() => {
    if (!isReady) return

    if (built !== pickConfigParams(queryString, configs)) {
      pendingRef.current.push(built)
    }
  }, [built])

  useEffect(() => {
    if (!isReady) return

    // Ignore params owned by others (e.g. wallet `tab`)
    const ownQueryString = pickConfigParams(queryString, configs)

    // URL already matches state
    if (ownQueryString === built) {
      pendingRef.current = []
      return
    }

    // Older self-made replace landing late (e.g. fast pagination clicks)
    const idx = pendingRef.current.lastIndexOf(ownQueryString)
    if (idx >= 0) {
      pendingRef.current = pendingRef.current.slice(idx + 1)
      return
    }

    // External change → reset from URL, missing params fall back to defaults
    pendingRef.current = []
    onSync(parseParamsToState(queryString, defaultFormSearch, configs))
  }, [queryString])
}

/**
 * Keep only the params declared in configs, in config order.
 * @param queryString - Raw URL query string
 * @param configs - Param configs of the screen
 * @returns Query string with config params only
 */
function pickConfigParams<T>(
  queryString: string,
  configs: ISearchParamConfig<T>[],
) {
  const params = new URLSearchParams(queryString)
  const picked = new URLSearchParams()
  configs.forEach(({ key }) => {
    params.getAll(key as string).forEach((v) => picked.append(key as string, v))
  })
  return picked.toString()
}

interface SyncSearchParamsProps<T> {
  queryString: string
  formSearch: T
  defaultFormSearch: T
  configs: ISearchParamConfig<T>[]
  isReady: boolean
  onSync: (formSearch: T) => void
}
