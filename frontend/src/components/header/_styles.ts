/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 10,
    width: '100%',
    borderBottom: '1px solid',
    borderColor: 'divider',
    backgroundColor: 'background.paper',
  },
  inner: {
    boxSizing: 'border-box',
    width: '100%',
    maxWidth: pxToRem(1200),
    margin: '0 auto',
    padding: `${pxToRem(12)} ${pxToRem(16)}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: pxToRem(16),
    flexWrap: 'wrap',
  },
  brand: { fontWeight: 700, color: 'text.primary' },
  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    minWidth: 0,
    maxWidth: '100%',
    gap: { xs: 1, sm: pxToRem(12) },
  },
  locale: { minWidth: { xs: 0, sm: pxToRem(110) }, maxWidth: '100%' },
  userName: { fontWeight: 600, minWidth: 0, overflowWrap: 'anywhere' },
} as const satisfies Record<string, SxProps<Theme>>
