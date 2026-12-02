/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { SxProps, Theme } from '@mui/material'
import { ReactNode } from 'react'
import { IPaginate } from '../pagination'

/** Cards per row at each breakpoint. */
export interface IGridColumns {
  xs?: number
  sm?: number
  md?: number
  lg?: number
}

export type GridData<T> = T[] | IPaginate<T> | null

export interface IGridViewProps<T> {
  /** Plain array, or the BE page (`IPaginate<T>`): then record summary + pagination are shown. */
  data: GridData<T>
  renderItem: (item: T, index: number) => ReactNode
  /** Stable key per item (default: index). */
  getKey?: (item: T, index: number) => string | number
  /** Default `{ xs: 1, sm: 2, md: 3, lg: 4 }` */
  columns?: IGridColumns
  /** Gap between cards in px. Default 16 */
  gap?: number
  onPageChange?: (page: number) => void
  /** Text shown when there are no items (default: "No data") */
  emptyMessage?: string
  /** True while fetching: shows skeletons on initial load, dims existing items on refetch. */
  loading?: boolean
  /** Number of skeleton cards to render on initial load (default 10). */
  skeletonCount?: number
  /** Custom skeleton card renderer shown while initial data is loading. */
  renderSkeleton?: (index: number) => ReactNode
  containerSx?: SxProps<Theme>
}
