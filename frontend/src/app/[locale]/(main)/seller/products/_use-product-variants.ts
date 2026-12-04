/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Dispatch, SetStateAction, useMemo, useState } from 'react'
import { Lang } from '@/i18n/lang'
import apiClient from '@/shared/api-client'
import { MAX_FILE_SIZE, PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { trans } from '@/shared/utils'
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

/**
 * Sub-hook quản lý biến thể SKU cho form sản phẩm của Seller (tách theo SRP):
 * - Thêm/xóa tối đa 2 nhóm tùy chọn (vd: Size, Màu) và tối đa 10 giá trị/nhóm (hỗ trợ nhập nhanh ngăn cách bằng dấu phẩy).
 * - Sinh động ma trận SKU (`skuRows`) từ `buildSkuRows`, chỉnh từng ô giá/tồn/SKU, áp dụng hàng loạt (`applyBulkToAll`)
 *   và upload/gỡ ảnh đại diện riêng cho từng biến thể.
 */
export function useProductVariants(
  form: IProductFormState,
  setForm: Dispatch<SetStateAction<IProductFormState>>,
  setErrors: Dispatch<SetStateAction<ProductFormErrors>>,
) {
  const [bulk, setBulk] = useState<IBulkSkuDraft>(EMPTY_BULK)
  const [uploadingVariantKey, setUploadingVariantKey] = useState<string | null>(
    null,
  )

  // Tính lại ma trận tổ hợp SKU chỉ khi danh sách nhóm tùy chọn hoặc dữ liệu từng ô thay đổi.
  const skuRows = useMemo(
    () => buildSkuRows(form.optionGroups, form.skuMap),
    [form.optionGroups, form.skuMap],
  )

  /** Đặt lại thanh áp dụng nhanh giá/tồn/SKU về rỗng khi mở hộp thoại mới. */
  const resetBulk = () => setBulk(EMPTY_BULK)

  /** Thêm một nhóm tùy chọn mới (chặn khi đã đạt trần MAX_OPTION_GROUPS = 2). */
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

  /** Xóa hoàn toàn một nhóm tùy chọn theo chỉ số. */
  const removeOptionGroup = (groupIndex: number) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.filter((_, i) => i !== groupIndex),
    }))
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  /** Đổi tên nhóm tùy chọn (vd: "Size", "Màu sắc"). */
  const setOptionGroupName = (groupIndex: number, name: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g, i) =>
        i === groupIndex ? { ...g, name } : g,
      ),
    }))
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  /** Cập nhật chuỗi đang gõ ở ô thêm giá trị của nhóm (chưa bấm Enter/Thêm). */
  const setOptionPendingValue = (groupIndex: number, pendingValue: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g, i) =>
        i === groupIndex ? { ...g, pendingValue } : g,
      ),
    }))
  }

  /** Tách chuỗi nhập theo dấu phẩy, lọc trùng (không phân biệt hoa thường) và thêm vào nhóm (tối đa 10 giá trị). */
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

  /** Xóa 1 giá trị cụ thể ra khỏi nhóm tùy chọn. */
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

  /** Cập nhật một ô (giá / tồn kho / mã SKU) của đúng dòng biến thể theo `key` tổ hợp. */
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

  /** Cập nhật giá trị ô nhập trên thanh "Áp dụng cho tất cả phân loại". */
  const setBulkField = (field: keyof IBulkSkuDraft, value: string) => {
    setBulk((prev) => ({ ...prev, [field]: value }))
  }

  /** Áp dụng đồng loạt giá, tồn kho hoặc tiền tố mã SKU cho toàn bộ các dòng trong ma trận hiện tại. */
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

  /** Upload ảnh riêng cho 1 dòng biến thể SKU (tái sử dụng endpoint `POST /seller/products/images`). */
  const uploadVariantImage = async (key: string, file: File | null) => {
    if (!file) return
    if (
      !file.type.startsWith('image/') ||
      file.size <= 0 ||
      file.size > MAX_FILE_SIZE
    ) {
      setErrors((prev) => ({
        ...prev,
        variants: trans(Lang.seller_products.invalid_image_error),
      }))
      return
    }

    const body = new FormData()
    body.append('files', file)

    setUploadingVariantKey(key)
    setErrors((prev) => ({ ...prev, variants: '' }))
    try {
      const res = await apiClient.post<
        unknown,
        IBaseResponse<{ urls: string[] }>
      >(PathApi.sellerProductImages, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const url = res?.data?.urls?.[0]
      if (url) {
        setForm((prev) => ({
          ...prev,
          skuMap: {
            ...prev.skuMap,
            [key]: { ...(prev.skuMap[key] ?? EMPTY_CELL), imageUrl: url },
          },
        }))
      }
    } catch {
      // apiClient tự hiển thị hộp thoại lỗi dùng chung.
    } finally {
      setUploadingVariantKey(null)
    }
  }

  /** Gỡ ảnh riêng khỏi 1 dòng biến thể (khi lưu sản phẩm, BE sẽ tự dọn ảnh mồ côi nếu không còn nơi nào dùng). */
  const removeVariantImage = (key: string) => {
    setForm((prev) => ({
      ...prev,
      skuMap: {
        ...prev.skuMap,
        [key]: { ...(prev.skuMap[key] ?? EMPTY_CELL), imageUrl: '' },
      },
    }))
    setErrors((prev) => ({ ...prev, variants: '' }))
  }

  return {
    bulk,
    skuRows,
    uploadingVariantKey,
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
    uploadVariantImage,
    removeVariantImage,
  }
}
