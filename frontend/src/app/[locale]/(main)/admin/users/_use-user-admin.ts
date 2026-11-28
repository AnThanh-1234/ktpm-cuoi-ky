/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios from 'axios'
import { useEffect, useState } from 'react'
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
import {
  IOptionValue,
  ISearchParamConfig,
} from '@/shared/interfaces/share.interface'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePaginatedList } from '@/shared/hooks/use-paginated-list'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { trans } from '@/shared/utils'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { IAdminUser, IUserAdminForm, UserAdminView } from '.'

const PAGE_SIZE = 10

const INITIAL_FORM: IUserAdminForm = { page: 1, keyword: '', role: '' }

const URL_PARAMS: ISearchParamConfig<IUserAdminForm>[] = [
  { key: 'page', type: 'number' },
  { key: 'keyword', type: 'string' },
  { key: 'role', type: 'string' },
]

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
  const [view, setView] = useState<UserAdminView>('table')

  // Common paginated-list form: filters + page + URL sync + API call.
  const list = usePaginatedList<IAdminUser, IUserAdminForm>({
    url: PathApi.adminUsers,
    take: PAGE_SIZE,
    initialForm: INITIAL_FORM,
    urlParams: URL_PARAMS,
    enabled: guard.allowed,
  })

  // Search box: typed text is debounced before it becomes a filter.
  const [keywordInput, setKeywordInput] = useState(list.form.keyword)
  const debouncedKeyword = useDebouncedValue(keywordInput.trim(), 400)
  const { setFilters } = list

  useEffect(() => {
    if (debouncedKeyword !== list.form.keyword) {
      setFilters({ keyword: debouncedKeyword })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword])

  // URL changed from outside (back/forward): show it in the box.
  useEffect(() => {
    if (list.form.keyword !== keywordInput.trim()) {
      setKeywordInput(list.form.keyword)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.form.keyword])

  const role =
    ROLE_OPTIONS.find((o) => o.value === list.form.role) ?? ROLE_OPTIONS[0]
  const setRole = (o: IOptionValue) => setFilters({ role: String(o.value) })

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
      list.reload()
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
    data: list.data,
    locale,
    guard,
    view,
    setView,
    keyword: keywordInput,
    setKeyword: setKeywordInput,
    role,
    setRole,
    setPage: list.setPage,
    canToggle,
    confirmToggle,
  }
}
