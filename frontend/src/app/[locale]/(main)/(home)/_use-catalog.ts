/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect, useState } from 'react'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import {
  IOptionValue,
  ISearchParamConfig,
} from '@/shared/interfaces/share.interface'
import { useCategories } from '@/shared/hooks/use-categories'
import { usePaginatedList } from '@/shared/hooks/use-paginated-list'
import { IProduct, IProductShop } from '@/shared/interfaces/product.interface'
import { ICatalogForm } from '.'

const PAGE_SIZE = 15

const INITIAL_FORM: ICatalogForm = {
  page: 1,
  keyword: '',
  categoryId: '',
  sellerId: '',
}

const URL_PARAMS: ISearchParamConfig<ICatalogForm>[] = [
  { key: 'page', type: 'number' },
  { key: 'keyword', type: 'string' },
  { key: 'categoryId', type: 'string' },
  { key: 'sellerId', type: 'string' },
]

const ALL_CATEGORIES: IOptionValue = {
  value: '',
  label: Lang.catalog.category_all,
}

export function useCatalog() {
  // Common paginated-list form: filters + page + URL sync + API call.
  const list = usePaginatedList<IProduct, ICatalogForm>({
    url: PathApi.products,
    take: PAGE_SIZE,
    initialForm: INITIAL_FORM,
    urlParams: URL_PARAMS,
  })

  const sellerId = list.form.sellerId
  const categories = useCategories(true, sellerId || undefined)

  const [activeShop, setActiveShop] = useState<IProductShop | null>(null)

  useEffect(() => {
    if (!sellerId) {
      setActiveShop(null)
      return
    }
    let active = true
    apiClient
      .get<IProductShop, IBaseResponse<IProductShop>>(PathApi.shop(sellerId), {
        skipHandleNotFound: true,
        skipCancel: true,
      })
      .then((res) => active && setActiveShop(res?.data ?? null))
      .catch(() => active && setActiveShop(null))
    return () => {
      active = false
    }
  }, [sellerId])

  const categoryOptions = [ALL_CATEGORIES, ...categories.options]
  const category =
    categoryOptions.find((o) => o.value === list.form.categoryId) ??
    ALL_CATEGORIES
  const setCategory = (o: IOptionValue) =>
    list.setFilters({ categoryId: String(o.value) })
  const clearSellerFilter = () => list.setFilters({ sellerId: '' })

  return {
    data: list.data,
    loading: list.loading,
    categoryOptions,
    categoryTree: categories.tree,
    category,
    setCategory,
    sellerId,
    activeShop,
    clearSellerFilter,
    setPage: list.setPage,
  }
}
