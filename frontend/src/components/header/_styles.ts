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
    maxWidth: pxToRem(1200),
    margin: '0 auto',
    padding: `${pxToRem(12)} ${pxToRem(16)}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: pxToRem(16),
  },
  brand: { fontWeight: 700, color: 'text.primary' },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: pxToRem(12),
  },
  locale: { minWidth: pxToRem(110) },
  userName: { fontWeight: 600 },
} as const satisfies Record<string, SxProps<Theme>>
