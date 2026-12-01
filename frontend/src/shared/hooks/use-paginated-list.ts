/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { AxiosRequestConfig } from 'axios'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter } from '@/app/routes'
import apiClient from '@/shared/api-client'
import { IPaginate } from '@/components/pagination'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { ISearchParamConfig } from '@/shared/interfaces/share.interface'
import { useSyncSearchParams } from '@/shared/hooks/use-sync-search-params'
import { buildParamsFromState, parseParamsToState } from '@/shared/utils.router'

/** Every paginated form has the current page; add your own filters next to it. */
export interface IPageForm {
  page: number
}

export interface IPaginatedListOptions<F extends IPageForm> {
  /** BE endpoint returning `PageDto<T>` (`IPaginate<T>`), e.g. PathApi.adminUsers */
  url: string
  /** Rows per page (BE max 50). Default 10 */
  take?: number
  /** Filters + `page: 1`. Must be a stable object (module constant). */
  initialForm: F
  /**
   * Form keys mirrored in the URL (`?page=2&keyword=an`) so reload, back/forward
   * and shared links keep the list state. Include `page`. Omit to keep state local.
   */
  urlParams?: ISearchParamConfig<F>[]
  /** Map the form to extra query params (default: every key except `page`). */
  toParams?: (form: F) => Record<string, unknown>
  /** Set false to wait (e.g. until the session/role is ready). Default true */
  enabled?: boolean
  /** Extra axios config, e.g. `{ skipHandleForbidden: true }` */
  requestConfig?: AxiosRequestConfig
}

/**
 * Common paginated-list form (FE counterpart of BE `PageOptions` + `PageDto<T>`).
 * Owns the filters + page state, the URL sync and the API call, so a list screen only
 * declares its filters and renders `data` with <DataTable/> or <GridView/>:
 *
 * ```ts
 * const list = usePaginatedList<IUser, IForm>({ url, initialForm, urlParams })
 * list.setFilters({ keyword })   // changes a filter and goes back to page 1
 * list.setPage(3)                // <DataTable data={list.data} onPageChange={list.setPage} />
 * ```
 */
export function usePaginatedList<T, F extends IPageForm>({
  url,
  take = 10,
  initialForm,
  urlParams,
  toParams,
  enabled = true,
  requestConfig,
}: IPaginatedListOptions<F>) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const queryString = useMemo(() => searchParams.toString(), [searchParams])

  // Parsed from the URL on the very first render, so server and client agree (no flash of page 1).
  const [form, setForm] = useState<F>(() =>
    urlParams
      ? parseParamsToState(queryString, initialForm, urlParams)
      : initialForm,
  )
  const [data, setData] = useState<IPaginate<T> | null>(null)
  const [loading, setLoading] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // ---- URL mirror ----
  const isFirstRun = useRef(true)
  useEffect(() => {
    if (!urlParams) return
    if (isFirstRun.current) {
      isFirstRun.current = false // keep the URL untouched on load
      return
    }
    const next = buildParamsFromState(form, urlParams)
    if (next === queryString) return
    router.replace(next ? `${pathname}?${next}` : pathname)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form])

  // Back/forward or a menu click on the same page: re-read the form from the URL.
  // Enabled only after the first render, otherwise an empty URL (page 1) would look like an external change
  // and trigger a second fetch on load.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  useSyncSearchParams({
    queryString,
    formSearch: form,
    defaultFormSearch: initialForm,
    configs: urlParams ?? [],
    isReady: !!urlParams && ready,
    onSync: (next) => setForm(next),
  })

  // ---- Fetch ----
  const latest = useRef(0)
  useEffect(() => {
    if (!enabled) return
    const seq = ++latest.current

    const extra = toParams
      ? toParams(form)
      : Object.fromEntries(Object.entries(form).filter(([k]) => k !== 'page'))
    const params: Record<string, unknown> = { page: form.page, take, ...extra }
    for (const k of Object.keys(params)) {
      if (params[k] === undefined || params[k] === null || params[k] === '')
        delete params[k]
    }

    const run = async () => {
      setLoading(true)
      try {
        const res = await apiClient.get<
          IPaginate<T>,
          IBaseResponse<IPaginate<T>>
        >(url, {
          params,
          ...requestConfig,
        })
        // A superseded/cancelled request resolves without data: keep what we have.
        if (seq === latest.current && res?.data) setData(res.data)
      } catch {
        // Errors are shown by api-client (403 -> 403 page, 5xx -> error dialog...).
      } finally {
        if (seq === latest.current) setLoading(false)
      }
    }
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, enabled, url, take, reloadKey])

  // The page no longer exists (e.g. the last row was removed): fall back to the last page.
  useEffect(() => {
    if (data && data.totalPage > 0 && form.page > data.totalPage) {
      setForm((prev) => ({ ...prev, page: data.totalPage }))
    }
  }, [data, form.page])

  const setPage = useCallback(
    (page: number) => setForm((prev) => ({ ...prev, page })),
    [],
  )

  /** Change filters; always returns to the first page. */
  const setFilters = useCallback(
    (partial: Partial<Omit<F, 'page'>>) =>
      setForm((prev) => ({ ...prev, ...partial, page: 1 })),
    [],
  )

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  /** Update a matching row in-place from a mutation response (avoids a redundant list GET). */
  const updateItem = useCallback(
    (predicate: (item: T) => boolean, updater: (item: T) => T) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              data: prev.data.map((item) =>
                predicate(item) ? updater(item) : item,
              ),
            }
          : prev,
      )
    },
    [],
  )

  return {
    data,
    form,
    loading,
    setPage,
    setFilters,
    setForm,
    reload,
    updateItem,
  }
}
