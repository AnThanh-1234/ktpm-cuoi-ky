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

const fetchCategories = async (): Promise<ICategory[]> => {
  const res = await apiClient.get<ICategory[], IBaseResponse<ICategory[]>>(
    PathApi.categories,
    { skipCancel: true },
  )
  return res?.data ?? []
}

/** Revalidate the shared category tree cache (e.g. after seller/admin changes). */
export function refreshCategories() {
  return mutate(PathApi.categories)
}

/** Flatten the category tree depth-first; the label is indented by depth. */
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
 * Loads `GET /categories` via SWR shared cache so Header, Home, and management
 * pages reuse one deduplicated response without aborting each other.
 */
export function useCategories(withCount = true) {
  const { data } = useSWR<ICategory[]>(PathApi.categories, fetchCategories, {
    dedupingInterval: 60_000,
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  })

  const tree = data ?? EMPTY_CATEGORIES

  const options = useMemo(
    () => flattenCategories(tree, 0, withCount),
    [tree, withCount],
  )
  return { tree, options }
}
