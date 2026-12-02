import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(20),
    paddingBlock: pxToRem(24),
  },
  total: { color: 'text.secondary' },
  orderId: { fontFamily: 'monospace' },
  chip: { fontWeight: 600, alignSelf: 'flex-start' },
  itemName: { display: 'block', fontWeight: 500 },
  itemVariant: { display: 'block', color: 'text.secondary', marginTop: '2px' },
  totalAmount: { fontWeight: 700, color: '#ee4d2d' },
  actionButton: { minWidth: pxToRem(92) },
  detailBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(20),
    paddingBlock: pxToRem(12),
  },
  metaGrid: {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
    gap: pxToRem(16),
  },
  metaItem: { display: 'flex', flexDirection: 'column', gap: pxToRem(6) },
  muted: { color: 'text.secondary' },
  itemsTable: {
    width: '100%',
    borderCollapse: 'collapse',
    '& th, & td': {
      padding: `${pxToRem(10)} ${pxToRem(8)}`,
      borderBottom: '1px solid',
      borderColor: 'divider',
      textAlign: 'left',
    },
    '& th': { color: 'text.secondary', fontWeight: 600 },
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: pxToRem(16),
    alignItems: 'center',
  },
  dialogActions: { padding: pxToRem(16) },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: pxToRem(8),
  },
} as const satisfies Record<string, SxProps<Theme>>
