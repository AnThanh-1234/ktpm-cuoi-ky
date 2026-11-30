/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Dispatch, SetStateAction, useMemo, useState } from 'react'
import {
  IBulkSkuDraft,
  IProductFormState,
  ProductFormErrors,
} from './_interface'
import {
  EMPTY_BULK,
  EMPTY_CELL,
  MAX_OPTION_GROUPS,
  MAX_VALUES_PER_GROUP,
  buildSkuRows,
} from './_variant-matrix'

export function useProductVariants(
  form: IProductFormState,
  setForm: Dispatch<SetStateAction<IProductFormState>>,
  setErrors: Dispatch<SetStateAction<ProductFormErrors>>,
) {
  const [bulk, setBulk] = useState<IBulkSkuDraft>(EMPTY_BULK)

  const skuRows = useMemo(
    () => buildSkuRows(form.optionGroups, form.skuMap),
    [form.optionGroups, form.skuMap],
  )

  const resetBulk = () => setBulk(EMPTY_BULK)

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

  return {
    bulk,
    skuRows,
    resetBulk,
    addOptionGroup,
    removeOptionGroup,
    setOptionGroupName,
    setOptionPendingValue,
    addOptionValues,
    removeOptionValue,
    setSkuCell,
    setBulkField,
    applyBulkToAll,
  }
}
