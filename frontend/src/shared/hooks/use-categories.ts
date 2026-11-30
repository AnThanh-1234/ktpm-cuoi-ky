/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect, useMemo, useState } from 'react'
import apiClient from '@/shared/api-client'
import { PathApi } from '@/shared/constants'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { ICategory } from '@/shared/interfaces/product.interface'
import { IOptionValue } from '@/shared/interfaces/share.interface'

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

/** Loads `GET /categories` once and exposes it as a tree and as Select options. */
export function useCategories(withCount = true) {
  const [tree, setTree] = useState<ICategory[]>([])

  useEffect(() => {
    let active = true
    apiClient
      .get<ICategory[], IBaseResponse<ICategory[]>>(PathApi.categories)
      .then((res) => active && setTree(res?.data ?? []))
      .catch(() => {
        // apiClient presents the shared API error dialog.
      })
    return () => {
      active = false
    }
  }, [])

  const options = useMemo(
    () => flattenCategories(tree, 0, withCount),
    [tree, withCount],
  )
  return { tree, options }
}
