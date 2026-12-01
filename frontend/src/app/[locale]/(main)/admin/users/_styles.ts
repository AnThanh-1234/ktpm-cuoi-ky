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
  total: {
    alignSelf: 'flex-end',
    height: pxToRem(42),
    display: 'flex',
    alignItems: 'center',
    color: 'text.secondary',
  },
  chip: { fontWeight: 600 },
  actionButton: { minWidth: pxToRem(96) },
  viewToggle: { marginLeft: 'auto', height: pxToRem(42) },
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(8),
    padding: pxToRem(16),
    height: '100%',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: pxToRem(8),
  },
  cardName: { overflowWrap: 'anywhere' },
  cardEmail: { color: 'text.secondary', overflowWrap: 'anywhere' },
  cardActions: { marginTop: 'auto', paddingTop: pxToRem(8) },
} as const satisfies Record<string, SxProps<Theme>>
