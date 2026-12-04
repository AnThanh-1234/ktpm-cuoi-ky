/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useMemo } from 'react'
import useSWR, { mutate } from 'swr'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { ICategory } from '@/shared/interfaces/product.interface'
import { IOptionValue } from '@/shared/interfaces/share.interface'

const EMPTY_CATEGORIES: ICategory[] = []

/** Gọi API lấy cây danh mục (được truyền vào SWR fetcher). */
const fetchCategories = async (url: string): Promise<ICategory[]> => {
  const res = await apiClient.get<ICategory[], IBaseResponse<ICategory[]>>(
    url,
    { skipCancel: true },
  )
  return res?.data ?? []
}

/**
 * Làm mới toàn bộ cache cây danh mục trong SWR (thường gọi sau khi Admin thêm/xóa danh mục
 * hoặc Seller cập nhật sản phẩm làm đổi số lượng hiển thị trên cây).
 */
export function refreshCategories() {
  return mutate(
    (key) => typeof key === 'string' && key.startsWith(PathApi.categories),
  )
}

/**
 * Trải phẳng cây danh mục (Composite từ BE) theo chiều sâu (DFS) để đổ vào Select/Dropdown.
 * Mỗi cấp con được thụt lề bằng tiền tố `— ` tương ứng độ sâu `depth` và có thể kèm `(productCount)`.
 */
export function flattenCategories(
  nodes: ICategory[],
  depth = 0,
  withCount = true,
): IOptionValue[] {
  return nodes.flatMap((c) => [
    {
      value: c.id,
      label: `${'— '.repeat(depth)}${c.name}${withCount ? ` (${c.productCount})` : ''}`,
      isNotTrans: true,
    },
    ...flattenCategories(c.children, depth + 1, withCount),
  ])
}

/**
 * Hook tải cây danh mục `GET /categories` (có thể lọc theo `sellerId` khi đang xem trang của 1 shop)
 * thông qua cache dùng chung của SWR (dedupe 60 giây), giúp Header, Trang chủ và trang quản lý
 * dùng chung 1 response mà không gọi lặp hay hủy request lẫn nhau.
 */
export function useCategories(withCount = true, sellerId?: string) {
  const trimmedSellerId = sellerId?.trim()
  const key = trimmedSellerId
    ? `${PathApi.categories}?sellerId=${encodeURIComponent(trimmedSellerId)}`
    : PathApi.categories

  const { data } = useSWR<ICategory[]>(key, fetchCategories, {
    dedupingInterval: 60_000,
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    keepPreviousData: true,
  })

  const tree = data ?? EMPTY_CATEGORIES

  const options = useMemo(
    () => flattenCategories(tree, 0, withCount),
    [tree, withCount],
  )
  return { tree, options }
}
