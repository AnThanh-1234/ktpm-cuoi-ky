/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Lang } from '@/i18n/lang'
import { IProduct } from '@/shared/interfaces/product.interface'
import { trans } from '@/shared/utils'
import {
  IBulkSkuDraft,
  IOptionGroupDraft,
  IProductFormState,
  ISkuCellDraft,
  ISkuRow,
  ProductFormErrors,
} from './_interface'

export const MAX_OPTION_GROUPS = 2
export const MAX_VALUES_PER_GROUP = 10

export const EMPTY_BULK: IBulkSkuDraft = { price: '', stock: '', sku: '' }
export const EMPTY_CELL: ISkuCellDraft = {
  price: '',
  stock: '0',
  sku: '',
  imageUrl: '',
}

export function variantComboKey(attributes: Record<string, string>): string {
  return Object.entries(attributes)
    .map(([k, v]) => `${k.trim().toLowerCase()}=${v.trim().toLowerCase()}`)
    .sort()
    .join('|')
}

export function buildSkuRows(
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

export function reconstructFromProduct(p: IProduct): {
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
      imageUrl: v.imageUrl ?? '',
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

/** Cheap client checks; BE validates everything again (422 per field). */
export function validateProductForm(
  form: IProductFormState,
  skuRows: ISkuRow[],
): ProductFormErrors {
  const required = (label: string) => trans(Lang.message.MSE00001, [label])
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

  return next
}
