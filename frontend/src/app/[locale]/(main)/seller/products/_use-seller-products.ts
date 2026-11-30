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
import {
  FieldErrorMapper,
  extractErrorMessage,
  handleUnprocessableErrors,
} from '@/shared/error-handler'
import { Role, TypeDialog } from '@/shared/shared.enum'
import {
  hideLoading,
  showDialog,
  showLoading,
  showSnackBar,
} from '@/shared/shared.slice'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IProduct } from '@/shared/interfaces/product.interface'
import {
  IOptionValue,
  ISearchParamConfig,
} from '@/shared/interfaces/share.interface'
import { useCategories } from '@/shared/hooks/use-categories'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { usePaginatedList } from '@/shared/hooks/use-paginated-list'
import { useRequireRole } from '@/shared/hooks/use-require-role'
import { trans } from '@/shared/utils'
import { useAppDispatch } from '@/stores/hooks'
import {
  IProductFormState,
  ISellerProductForm,
  ProductFormErrors,
  ProductFormField,
} from '.'

const PAGE_SIZE = 10

const INITIAL_FORM: ISellerProductForm = { page: 1, keyword: '' }

const URL_PARAMS: ISearchParamConfig<ISellerProductForm>[] = [
  { key: 'page', type: 'number' },
  { key: 'keyword', type: 'string' },
]

const EMPTY_FORM: IProductFormState = {
  name: '',
  description: '',
  price: '',
  categoryId: '',
  stock: '0',
  imageUrl: '',
}

export function useSellerProducts() {
  const dispatch = useAppDispatch()
  const locale = useLocale()
  const guard = useRequireRole([Role.SELLER])
  const categories = useCategories(false)

  const list = usePaginatedList<IProduct, ISellerProductForm>({
    url: PathApi.sellerProducts,
    take: PAGE_SIZE,
    initialForm: INITIAL_FORM,
    urlParams: URL_PARAMS,
    enabled: guard.allowed,
  })

  // Search box (debounced) -> filter.
  const [keywordInput, setKeywordInput] = useState(list.form.keyword)
  const debouncedKeyword = useDebouncedValue(keywordInput.trim(), 400)
  const { setFilters } = list
  useEffect(() => {
    if (debouncedKeyword !== list.form.keyword)
      setFilters({ keyword: debouncedKeyword })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword])
  useEffect(() => {
    if (list.form.keyword !== keywordInput.trim())
      setKeywordInput(list.form.keyword)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.form.keyword])

  // ---- create / edit form ----
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<IProduct | null>(null)
  const [form, setForm] = useState<IProductFormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<ProductFormErrors>({})

  const setField = (field: ProductFormField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setOpen(true)
  }

  const openEdit = (p: IProduct) => {
    setEditing(p)
    setForm({
      name: p.name,
      description: p.description ?? '',
      price: String(p.price),
      categoryId: p.categoryId,
      stock: String(p.stock),
      imageUrl: p.imageUrl ?? '',
    })
    setErrors({})
    setOpen(true)
  }

  const close = () => setOpen(false)

  const category: IOptionValue | undefined = categories.options.find(
    (o) => o.value === form.categoryId,
  )
  const setCategory = (o: IOptionValue) =>
    setField('categoryId', String(o.value))

  const required = (label: string) => trans(Lang.message.MSE00001, [label])

  /** Cheap client checks; the BE validates everything again (422 per field). */
  const validate = () => {
    const next: ProductFormErrors = {}
    if (!form.name.trim())
      next.name = required(trans(Lang.seller_products.f_name))
    if (!(Number(form.price) > 0))
      next.price = required(trans(Lang.seller_products.f_price))
    if (!form.categoryId)
      next.categoryId = required(trans(Lang.seller_products.f_category))
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async () => {
    if (!validate()) return

    const body = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      categoryId: form.categoryId,
      imageUrl: form.imageUrl.trim() || null,
      stock: Number(form.stock || 0),
    }

    dispatch(showLoading())
    try {
      const res = editing
        ? await apiClient.put<unknown, IBaseResponse>(
            PathApi.sellerProduct(editing.id),
            body,
          )
        : await apiClient.post<unknown, IBaseResponse>(
            PathApi.sellerProducts,
            body,
          )

      // Editing: stock has its own endpoint (absolute value).
      if (editing && body.stock !== editing.stock) {
        await apiClient.put(PathApi.productStock(editing.id), {
          quantity: body.stock,
        })
      }

      if (typeof res?.message === 'string') dispatch(showSnackBar(res.message))
      setOpen(false)
      list.reload()
    } catch (e) {
      if (axios.isAxiosError(e)) {
        const set = (field: ProductFormField) => (message: string) =>
          setErrors((prev) => ({ ...prev, [field]: message }))
        const fieldMap: FieldErrorMapper = {
          name: {
            setter: set('name'),
            labels: [trans(Lang.seller_products.f_name)],
          },
          description: {
            setter: set('description'),
            labels: [trans(Lang.seller_products.f_description)],
          },
          price: {
            setter: set('price'),
            labels: [trans(Lang.seller_products.f_price)],
          },
          categoryId: {
            setter: set('categoryId'),
            labels: [trans(Lang.seller_products.f_category)],
          },
          stock: {
            setter: set('stock'),
            labels: [trans(Lang.seller_products.f_stock)],
          },
          imageUrl: {
            setter: set('imageUrl'),
            labels: [trans(Lang.seller_products.f_image)],
          },
        }
        await handleUnprocessableErrors(e, fieldMap, dispatch)
      }
    } finally {
      dispatch(hideLoading())
    }
  }

  // ---- delete ----
  const remove = async (p: IProduct) => {
    dispatch(showLoading())
    try {
      const res = await apiClient.delete<unknown, IBaseResponse>(
        PathApi.sellerProduct(p.id),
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

  const confirmRemove = (p: IProduct) => {
    dispatch(
      showDialog({
        type: TypeDialog.CONFIRM,
        description: trans(Lang.seller_products.confirm_delete, [p.name]),
        textLeft: trans(Lang.seller_products.delete),
        textRight: trans(Lang.common.cancel),
        onLeft: () => remove(p),
      }),
    )
  }

  return {
    data: list.data,
    locale,
    guard,
    keyword: keywordInput,
    setKeyword: setKeywordInput,
    setPage: list.setPage,
    categoryOptions: categories.options,
    // form
    open,
    editing,
    form,
    errors,
    category,
    setField,
    setCategory,
    openCreate,
    openEdit,
    close,
    submit,
    confirmRemove,
  }
}
