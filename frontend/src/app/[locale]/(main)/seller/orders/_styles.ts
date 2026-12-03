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
  headerRow: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: pxToRem(12),
  },
  total: { color: 'text.secondary' },
  orderIdCell: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(2),
    textAlign: 'left',
    minWidth: 0,
    maxWidth: '100%',
  },
  orderId: { fontFamily: 'monospace', fontWeight: 600 },
  trackingId: {
    fontFamily: 'monospace',
    fontWeight: 600,
    color: 'text.primary',
    overflowWrap: 'anywhere',
  },
  trackingSub: {
    display: 'block',
    fontFamily: 'monospace',
    color: 'text.secondary',
    fontSize: pxToRem(11),
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '100%',
  },
  itemsCell: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(2),
    textAlign: 'left',
  },
  muted: { color: 'text.secondary' },
  chip: { fontWeight: 600, alignSelf: 'flex-start' },
  itemName: { display: 'block', fontWeight: 500 },
  itemVariant: { display: 'block', color: 'text.secondary', marginTop: '2px' },
  subtotalAmount: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#ee4d2d',
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: pxToRem(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButton: { minWidth: pxToRem(84) },
  detailBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(16),
    paddingTop: pxToRem(8),
  },
  metaGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
    gap: pxToRem(12),
  },
  metaItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(4),
  },
  itemsTable: {
    width: '100%',
    borderCollapse: 'collapse',
    '& th, & td': {
      padding: pxToRem(8),
      borderBottom: '1px solid',
      borderColor: 'divider',
    },
    '& th': {
      textAlign: 'left',
      color: 'text.secondary',
      fontWeight: 600,
    },
  },
  subtotalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: pxToRem(8),
  },
  dialogActions: { padding: pxToRem(16), gap: pxToRem(8) },
} as const satisfies Record<string, SxProps<Theme>>
