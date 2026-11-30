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
  total: { alignSelf: 'center', color: 'text.secondary' },
  createButton: { marginLeft: 'auto' },
  chip: { fontWeight: 600 },
  actions: { display: 'flex', gap: pxToRem(8), justifyContent: 'center' },
  actionButton: { minWidth: pxToRem(72) },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(16),
    paddingTop: pxToRem(8),
    minWidth: { sm: pxToRem(480) },
  },
  formActions: { padding: pxToRem(16) },
} as const satisfies Record<string, SxProps<Theme>>
