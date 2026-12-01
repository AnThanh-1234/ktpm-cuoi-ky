/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
import { SxProps, Theme } from '@mui/material'
import { ReactNode } from 'react'
import { IPaginate } from '../pagination'

export type TableData<T> = T[] | IPaginate<T> | null
export interface DataTableProps<T> {
  columns: IColumn<T>[]
  data: TableData<T>
  minWidth?: string | number
  containerSx?: SxProps<Theme>
  onPageChange?: (page: number) => void
  /** Called when a main row is clicked */
  onRowClick?: (row: T, index: number) => void
  /** Render expandable sub-rows beneath each parent row (e.g. seasons in a ranking) */
  renderSubRows?: (row: T, index: number) => ReactNode
  /** Whether sub-rows are expanded by default. Defaults to false */
  defaultExpanded?: boolean
  /** Called when a row is expanded (not collapsed) */
  onExpandRow?: (row: T, index: number) => void
  /** Called when a row is collapsed, e.g. to drop the sub-row data it loaded */
  onCollapseRow?: (row: T, index: number) => void
}

export interface IColumn<T> {
  title: string
  field?: keyof T | string
  align?: 'left' | 'center' | 'right'
  width?: string | number
  minWidth?: string | number
  render?: (row: T, index: number) => ReactNode
}
