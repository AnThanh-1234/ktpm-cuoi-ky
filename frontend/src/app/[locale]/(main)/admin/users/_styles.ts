/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(20),
    paddingBlock: pxToRem(24),
  },
  filters: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: pxToRem(16),
  },
  search: { width: pxToRem(320), maxWidth: '100%' },
  roleSelect: { width: pxToRem(220), maxWidth: '100%' },
  total: { alignSelf: 'center', color: 'text.secondary' },
  chip: { fontWeight: 600 },
  actionButton: { minWidth: pxToRem(96) },
} as const satisfies Record<string, SxProps<Theme>>
