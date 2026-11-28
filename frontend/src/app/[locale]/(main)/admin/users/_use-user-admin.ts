/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios from 'axios'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from 'next-intl'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { extractErrorMessage } from '@/shared/error-handler'
import { TypeDialog, Role } from '@/shared/shared.enum'
import {
  hideLoading,
  showDialog,
  showLoading,
  showSnackBar,
} from '@/shared/shared.slice'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IOptionValue } from '@/shared/interfaces/share.interface'
import { IPaginate } from '@/components/pagination'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { trans } from '@/shared/utils'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { IAdminUser, IUserAdminState } from '.'

const PAGE_SIZE = 10
const SEARCH_DEBOUNCE_MS = 400

/** Options of the role filter; labels are Lang keys (the Select translates them). */
export const ROLE_OPTIONS: IOptionValue[] = [
  { value: '', label: Lang.admin_users.role_all },
  { value: Role.CUSTOMER, label: Lang.admin_users.role_customer },
  { value: Role.SELLER, label: Lang.admin_users.role_seller },
  { value: Role.ADMIN, label: Lang.admin_users.role_admin },
]

export function useUserAdmin() {
  const dispatch = useAppDispatch()
  const locale = useLocale()
  const guard = useRequireRole([Role.ADMIN])
  const me = useAppSelector((s) => s.shared.userInfo)

  const [state, setState] = useState<IUserAdminState>({
    keyword: '',
    role: ROLE_OPTIONS[0],
    page: 1,
    data: null,
  })
  // The keyword actually sent to the API (debounced), so we don't call per keystroke.
  const [query, setQuery] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const setKeyword = (keyword: string) => {
    setState((prev) => ({ ...prev, keyword }))
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setQuery(keyword.trim())
      setState((prev) => ({ ...prev, page: 1 }))
    }, SEARCH_DEBOUNCE_MS)
  }

  const setRole = (role: IOptionValue) =>
    setState((prev) => ({ ...prev, role, page: 1 }))

  const setPage = (page: number) => setState((prev) => ({ ...prev, page }))

  const load = useCallback(async () => {
    if (!guard.allowed) return
    try {
      const res = await apiClient.get<
        IPaginate<IAdminUser>,
        IBaseResponse<IPaginate<IAdminUser>>
      >(PathApi.adminUsers, {
        params: {
          page: state.page,
          pageSize: PAGE_SIZE,
          keyword: query || undefined,
          role: state.role.value || undefined,
        },
      })
      // A superseded (cancelled) request resolves with no data: keep what we have.
      if (res?.data) setState((prev) => ({ ...prev, data: res.data }))
    } catch {
      // Errors are shown by api-client (403 -> 403 page, 5xx -> error dialog...).
    }
  }, [guard.allowed, state.page, state.role.value, query])

  useEffect(() => {
    load()
  }, [load])

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  /** Admin accounts (and yourself) cannot be locked; the BE rejects it too. */
  const canToggle = (u: IAdminUser) => u.role !== Role.ADMIN && u.id !== me?.id

  const toggleLock = async (u: IAdminUser) => {
    dispatch(showLoading())
    try {
      const res = await apiClient.post<unknown, IBaseResponse>(
        u.isLocked
          ? PathApi.adminUserUnlock(u.id)
          : PathApi.adminUserLock(u.id),
        undefined,
        // A business 403 (e.g. locking an admin) is shown as a dialog, not a redirect to /403.
        { skipHandleForbidden: true },
      )
      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      await load()
    } catch (e) {
      if (axios.isAxiosError(e)) {
        dispatch(
          showDialog({
            description: extractErrorMessage(e),
            type: TypeDialog.ERROR,
          }),
        )
      }
    } finally {
      dispatch(hideLoading())
    }
  }

  /** Ask for confirmation, then lock/unlock. */
  const confirmToggle = (u: IAdminUser) => {
    dispatch(
      showDialog({
        type: TypeDialog.CONFIRM,
        description: trans(
          u.isLocked
            ? Lang.admin_users.confirm_unlock
            : Lang.admin_users.confirm_lock,
          [u.name],
        ),
        textLeft: trans(
          u.isLocked ? Lang.admin_users.unlock : Lang.admin_users.lock,
        ),
        textRight: trans(Lang.common.cancel),
        onLeft: () => toggleLock(u),
      }),
    )
  }

  return {
    ...state,
    locale,
    guard,
    setKeyword,
    setRole,
    setPage,
    canToggle,
    confirmToggle,
  }
}
