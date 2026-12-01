import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  popover: {
    width: { xs: 'calc(100vw - 32px)', sm: pxToRem(380) },
    maxHeight: 'min(70vh, 520px)',
    overflowY: 'auto',
    paddingBlock: pxToRem(8),
  },
  title: { paddingInline: pxToRem(16), paddingBlock: pxToRem(8) },
  notification: { alignItems: 'flex-start', whiteSpace: 'normal' },
  unread: { backgroundColor: 'action.hover' },
  message: { whiteSpace: 'normal', overflowWrap: 'anywhere' },
  date: { color: 'text.secondary', marginTop: pxToRem(4) },
  empty: { padding: pxToRem(20), textAlign: 'center', color: 'text.secondary' },
  loading: { display: 'flex', justifyContent: 'center', padding: pxToRem(20) },
} as const satisfies Record<string, SxProps<Theme>>
