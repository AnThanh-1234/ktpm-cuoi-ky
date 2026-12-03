import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(20),
    paddingBlock: pxToRem(24),
  },
  toolbar: { display: 'flex', justifyContent: 'flex-end' },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: pxToRem(8),
  },
  actionButton: { minWidth: pxToRem(76) },
  statusChip: { fontWeight: 600 },
  form: { display: 'flex', flexDirection: 'column', gap: pxToRem(16), pt: 1 },
} as const satisfies Record<string, SxProps<Theme>>
