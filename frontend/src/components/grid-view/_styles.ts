/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'
import { IGridColumns } from '.'

const DEFAULT_COLUMNS: Required<IGridColumns> = { xs: 1, sm: 2, md: 3, lg: 4 }

export const styles = {
  /** CSS grid that wraps by breakpoint; cards in a row share the same width. */
  grid: (_: Theme, columns?: IGridColumns, gap = 16) => {
    const c = { ...DEFAULT_COLUMNS, ...columns }
    const repeat = (n: number) => `repeat(${n}, minmax(0, 1fr))`
    return {
      display: 'grid',
      gap: pxToRem(gap),
      gridTemplateColumns: {
        xs: repeat(c.xs),
        sm: repeat(c.sm),
        md: repeat(c.md),
        lg: repeat(c.lg),
      },
    }
  },
} as const satisfies Record<
  string,
  SxProps<Theme> | ((...args: never[]) => SxProps<Theme>)
>
