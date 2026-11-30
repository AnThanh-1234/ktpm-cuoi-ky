/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { useLocale } from 'next-intl'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { MAX_FILE_SIZE, PathApi } from '@/shared/constants'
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
  IBulkSkuDraft,
  IOptionGroupDraft,
  IProductFormState,
  ISellerProductForm,
  ISkuCellDraft,
  ISkuRow,
  ProductFormErrors,
  ProductFormField,
  ProductFormTextField,
} from '.'

const PAGE_SIZE = 10
const MAX_IMAGES = 10
const MAX_OPTION_GROUPS = 2
const MAX_VALUES_PER_GROUP = 10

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
  imageUrls: [],
  optionGroups: [],
  skuMap: {},
}

const EMPTY_BULK: IBulkSkuDraft = { price: '', stock: '', sku: '' }

const EMPTY_CELL: ISkuCellDraft = { price: '', stock: '0', sku: '' }

export function variantComboKey(attributes: Record<string, string>): string {
  return Object.entries(attributes)
    .map(([k, v]) => `${k.trim().toLowerCase()}=${v.trim().toLowerCase()}`)
    .sort()
    .join('|')
}

function buildSkuRows(
  groups: IOptionGroupDraft[],
  skuMap: Record<string, ISkuCellDraft>,
): ISkuRow[] {
  const active = groups
    .map((g) => ({ name: g.name.trim(), values: g.values }))
    .filter((g) => g.name.length > 0 && g.values.length > 0)
  if (active.length === 0) return []

  type Combo = { values: string[]; attributes: Record<string, string> }
  let combos: Combo[] = [{ values: [], attributes: {} }]

  for (const g of active) {
    const next: Combo[] = []
    for (const c of combos) {
      for (const val of g.values) {
        next.push({
          values: [...c.values, val],
          attributes: { ...c.attributes, [g.name]: val },
        })
      }
    }
    combos = next
  }

  return combos.map((c) => {
    const key = variantComboKey(c.attributes)
    return {
      key,
      label: c.values.join(' - '),
      values: c.values,
      attributes: c.attributes,
      cell: skuMap[key] ?? EMPTY_CELL,
    }
  })
}

function reconstructFromProduct(p: IProduct): {
  optionGroups: IOptionGroupDraft[]
  skuMap: Record<string, ISkuCellDraft>
} {
  const variants = p.variants ?? []
  if (variants.length === 0) return { optionGroups: [], skuMap: {} }

  const groupOrder: string[] = []
  const groupValues = new Map<string, string[]>()
  const skuMap: Record<string, ISkuCellDraft> = {}

  for (const v of variants) {
    for (const [k, val] of Object.entries(v.attributes ?? {})) {
      if (!groupValues.has(k)) {
        groupOrder.push(k)
        groupValues.set(k, [])
      }
      const list = groupValues.get(k)!
      if (!list.some((x) => x.toLowerCase() === val.toLowerCase())) {
        list.push(val)
      }
    }
    const key = variantComboKey(v.attributes ?? {})
    skuMap[key] = {
      id: v.id,
      price: String(v.price),
      stock: String(v.stock),
      sku: v.sku ?? '',
    }
  }

  const optionGroups: IOptionGroupDraft[] = groupOrder
    .slice(0, MAX_OPTION_GROUPS)
    .map((name) => ({
      name,
      values: (groupValues.get(name) ?? []).slice(0, MAX_VALUES_PER_GROUP),
      pendingValue: '',
    }))

  return { optionGroups, skuMap }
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
  const [bulk, setBulk] = useState<IBulkSkuDraft>(EMPTY_BULK)
  const [errors, setErrors] = useState<ProductFormErrors>({})
  const [uploading, setUploading] = useState(false)

  const skuRows = useMemo(
    () => buildSkuRows(form.optionGroups, form.skuMap),
    [form.optionGroups, form.skuMap],
  )

  const setField = (field: ProductFormTextField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setBulk(EMPTY_BULK)
    setErrors({})
    setOpen(true)
  }

  const openEdit = (p: IProduct) => {
    setEditing(p)
    const imageUrls =
      p.imageUrls && p.imageUrls.length > 0
        ? p.imageUrls
        : p.imageUrl
          ? [p.imageUrl]
          : []
    const { optionGroups, skuMap } = reconstructFromProduct(p)
    setForm({
      name: p.name,
      description: p.description ?? '',
      price: String(p.price),
      categoryId: p.categoryId,
      stock: String(p.stock),
      imageUrls,
      optionGroups,
      skuMap,
    })
    setBulk(EMPTY_BULK)
    setErrors({})
    setOpen(true)
  }

  const close = () => setOpen(false)

  // ---- option groups (max 2) & SKU matrix ----
  const addOptionGroup = () => {
    setForm((prev) => {
      if (prev.optionGroups.length >= MAX_OPTION_GROUPS) return prev
      return {
        ...prev,
        optionGroups: [
          ...prev.optionGroups,
          { name: '', values: [], pendingValue: '' },
        ],
      }
    })
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  const removeOptionGroup = (groupIndex: number) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.filter((_, i) => i !== groupIndex),
    }))
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  const setOptionGroupName = (groupIndex: number, name: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g, i) =>
        i === groupIndex ? { ...g, name } : g,
      ),
    }))
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  const setOptionPendingValue = (groupIndex: number, pendingValue: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g, i) =>
        i === groupIndex ? { ...g, pendingValue } : g,
      ),
    }))
  }

  const addOptionValues = (groupIndex: number) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g, i) => {
        if (i !== groupIndex) return g
        const incoming = g.pendingValue
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
        if (incoming.length === 0) return g
        const nextValues = [...g.values]
        for (const val of incoming) {
          if (nextValues.length >= MAX_VALUES_PER_GROUP) break
          if (!nextValues.some((v) => v.toLowerCase() === val.toLowerCase())) {
            nextValues.push(val)
          }
        }
        return { ...g, values: nextValues, pendingValue: '' }
      }),
    }))
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  const removeOptionValue = (groupIndex: number, valueIndex: number) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g, i) =>
        i === groupIndex
          ? { ...g, values: g.values.filter((_, vi) => vi !== valueIndex) }
          : g,
      ),
    }))
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  const setSkuCell = (
    key: string,
    field: 'price' | 'stock' | 'sku',
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      skuMap: {
        ...prev.skuMap,
        [key]: { ...(prev.skuMap[key] ?? EMPTY_CELL), [field]: value },
      },
    }))
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  const setBulkField = (field: keyof IBulkSkuDraft, value: string) => {
    setBulk((prev) => ({ ...prev, [field]: value }))
  }

  const applyBulkToAll = () => {
    if (skuRows.length === 0) return
    const priceVal = bulk.price.trim()
    const stockVal = bulk.stock.trim()
    const skuPrefix = bulk.sku.trim()
    if (!priceVal && !stockVal && !skuPrefix) return

    setForm((prev) => {
      const nextMap = { ...prev.skuMap }
      skuRows.forEach((row) => {
        const cur = nextMap[row.key] ?? EMPTY_CELL
        nextMap[row.key] = {
          ...cur,
          ...(priceVal ? { price: priceVal } : {}),
          ...(stockVal ? { stock: stockVal } : {}),
          ...(skuPrefix ? { sku: `${skuPrefix}-${row.values.join('-')}` } : {}),
        }
      })
      return { ...prev, skuMap: nextMap }
    })
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  // ---- images ----
  const uploadImages = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList)
    if (form.imageUrls.length + files.length > MAX_IMAGES) {
      setErrors((prev) => ({
        ...prev,
        imageUrls: trans(Lang.seller_products.max_images_error),
      }))
      return
    }
    const invalid = files.some(
      (f) =>
        !f.type.startsWith('image/') || f.size <= 0 || f.size > MAX_FILE_SIZE,
    )
    if (invalid) {
      setErrors((prev) => ({
        ...prev,
        imageUrls: trans(Lang.seller_products.invalid_image_error),
      }))
      return
    }

    const body = new FormData()
    files.forEach((f) => body.append('files', f))

    setUploading(true)
    setErrors((prev) => ({ ...prev, imageUrls: '' }))
    try {
      const res = await apiClient.post<
        unknown,
        IBaseResponse<{ urls: string[] }>
      >(PathApi.sellerProductImages, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const urls = res?.data?.urls ?? []
      if (urls.length > 0) {
        setForm((prev) => ({
          ...prev,
          imageUrls: [...prev.imageUrls, ...urls].slice(0, MAX_IMAGES),
        }))
      }
    } catch {
      // apiClient shows the shared error dialog.
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((u) => u !== url),
    }))
    setErrors((prev) => ({ ...prev, imageUrls: '' }))
  }

  const setPrimaryImage = (url: string) => {
    setForm((prev) => ({
      ...prev,
      imageUrls: [url, ...prev.imageUrls.filter((u) => u !== url)],
    }))
  }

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
    if (!form.description.trim())
      next.description = required(trans(Lang.seller_products.f_description))
    if (!(Number(form.price) > 0))
      next.price = required(trans(Lang.seller_products.f_price))
    if (!form.categoryId)
      next.categoryId = required(trans(Lang.seller_products.f_category))

    if (form.optionGroups.length > 0) {
      const groupNames = new Set<string>()
      let badGroup = false
      for (const g of form.optionGroups) {
        const trimmed = g.name.trim()
        if (!trimmed || g.values.length === 0) {
          badGroup = true
          break
        }
        const lower = trimmed.toLowerCase()
        if (groupNames.has(lower)) {
          badGroup = true
          break
        }
        groupNames.add(lower)
      }
      if (badGroup) {
        next.variants = trans(Lang.seller_products.option_group_invalid)
      } else {
        for (const row of skuRows) {
          const priceStr = row.cell.price.trim()
          const priceOk = priceStr === '' || Number(priceStr) > 0
          const stockNum = Number(row.cell.stock === '' ? '0' : row.cell.stock)
          if (!priceOk || Number.isNaN(stockNum) || stockNum < 0) {
            next.variants = trans(Lang.seller_products.variant_invalid)
            break
          }
        }
      }
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async () => {
    if (!validate()) return

    const variants = skuRows.map((row) => {
      const priceStr = row.cell.price.trim()
      return {
        ...(row.cell.id ? { id: row.cell.id } : {}),
        sku: row.cell.sku.trim() || null,
        price: priceStr === '' ? null : Number(priceStr),
        stock: Number(row.cell.stock || 0),
        attributes: row.attributes,
      }
    })

    const hasVariants = variants.length > 0
    const computedStock = hasVariants
      ? variants.reduce((sum, v) => sum + v.stock, 0)
      : Number(form.stock || 0)

    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      categoryId: form.categoryId,
      imageUrl: form.imageUrls[0] ?? null,
      imageUrls: form.imageUrls,
      variants,
      stock: computedStock,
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

      // Editing without variants: stock has its own endpoint (absolute value).
      if (editing && !hasVariants && body.stock !== editing.stock) {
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
          imageUrls: {
            setter: set('imageUrls'),
            labels: [trans(Lang.seller_products.f_images)],
          },
          variants: {
            setter: set('variants'),
            labels: [trans(Lang.seller_products.f_variants)],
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
    bulk,
    skuRows,
    errors,
    uploading,
    category,
    setField,
    setCategory,
    uploadImages,
    removeImage,
    setPrimaryImage,
    addOptionGroup,
    removeOptionGroup,
    setOptionGroupName,
    setOptionPendingValue,
    addOptionValues,
    removeOptionValue,
    setSkuCell,
    setBulkField,
    applyBulkToAll,
    openCreate,
    openEdit,
    close,
    submit,
    confirmRemove,
  }
}
