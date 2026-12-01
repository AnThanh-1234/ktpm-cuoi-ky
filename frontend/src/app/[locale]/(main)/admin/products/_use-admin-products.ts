'use client'

import axios from 'axios'
import { useEffect, useState } from 'react'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePaginatedList } from '@/shared/hooks/use-paginated-list'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { extractErrorMessage } from '@/shared/error-handler'
import { ISearchParamConfig } from '@/shared/interfaces/share.interface'
import { IProduct } from '@/shared/interfaces/product.interface'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { PathApi } from '@/shared/constants'
import apiClient from '@/shared/api-client'
import { Role, TypeDialog } from '@/shared/shared.enum'
import {
  hideLoading,
  showDialog,
  showLoading,
  showSnackBar,
} from '@/shared/shared.slice'
import { Lang } from '@/i18n/lang'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import { IAdminProductForm } from '.'

const INITIAL_FORM: IAdminProductForm = { page: 1, keyword: '' }
const URL_PARAMS: ISearchParamConfig<IAdminProductForm>[] = [
  { key: 'page', type: 'number' },
  { key: 'keyword', type: 'string' },
]

type ProductAction = 'hide' | 'unhide' | 'delete'

export function useAdminProducts() {
  const dispatch = useAppDispatch()
  const guard = useRequireRole([Role.ADMIN])
  const list = usePaginatedList<IProduct, IAdminProductForm>({
    url: PathApi.adminProducts,
    take: 10,
    initialForm: INITIAL_FORM,
    urlParams: URL_PARAMS,
    enabled: guard.allowed,
  })
  const [keywordInput, setKeywordInput] = useState(list.form.keyword)
  const debouncedKeyword = useDebouncedValue(keywordInput.trim(), 400)

  useEffect(() => {
    if (debouncedKeyword !== list.form.keyword) {
      list.setFilters({ keyword: debouncedKeyword })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword])

  useEffect(() => {
    if (list.form.keyword !== keywordInput.trim()) {
      // Keep the search input in sync with browser back/forward navigation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setKeywordInput(list.form.keyword)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.form.keyword])

  const mutate = async (product: IProduct, action: ProductAction) => {
    dispatch(showLoading())
    try {
      const request =
        action === 'delete'
          ? apiClient.delete<unknown, IBaseResponse>(
              PathApi.adminProductDelete(product.id),
              { skipHandleForbidden: true },
            )
          : apiClient.post<unknown, IBaseResponse>(
              action === 'hide'
                ? PathApi.adminProductHide(product.id)
                : PathApi.adminProductUnhide(product.id),
              undefined,
              { skipHandleForbidden: true },
            )
      const res = await request
      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      list.reload()
    } catch (error) {
      if (axios.isAxiosError(error)) {
        dispatch(
          showDialog({
            description: extractErrorMessage(error),
            type: TypeDialog.ERROR,
          }),
        )
      }
    } finally {
      dispatch(hideLoading())
    }
  }

  const confirmAction = (product: IProduct, action: ProductAction) => {
    const descriptionKey =
      action === 'delete'
        ? Lang.admin_products.confirm_delete
        : action === 'hide'
          ? Lang.admin_products.confirm_hide
          : Lang.admin_products.confirm_unhide
    const labelKey =
      action === 'delete'
        ? Lang.admin_products.delete
        : action === 'hide'
          ? Lang.admin_products.hide
          : Lang.admin_products.unhide

    dispatch(
      showDialog({
        type: TypeDialog.CONFIRM,
        description: trans(descriptionKey, [product.name]),
        textLeft: trans(labelKey),
        textRight: trans(Lang.common.cancel),
        onLeft: () => mutate(product, action),
      }),
    )
  }

  return {
    guard,
    data: list.data,
    keyword: keywordInput,
    setKeyword: setKeywordInput,
    setPage: list.setPage,
    confirmAction,
  }
}
