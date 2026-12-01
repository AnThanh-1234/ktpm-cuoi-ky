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
  total: {
    alignSelf: 'flex-end',
    height: pxToRem(42),
    display: 'flex',
    alignItems: 'center',
    color: 'text.secondary',
  },
  statusChip: { fontWeight: 600 },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: pxToRem(8),
  },
  actionButton: { minWidth: pxToRem(76) },
} as const satisfies Record<string, SxProps<Theme>>
