import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  popoverPaper: {
    mt: 1,
    borderRadius: '3px',
    border: '1px solid #e5e5e5',
    backgroundColor: '#ffffff',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.14)',
  },
  popover: {
    display: 'flex',
    flexDirection: 'column',
    width: { xs: 'calc(100vw - 32px)', sm: pxToRem(380) },
    maxHeight: 'min(70vh, 520px)',
    overflowY: 'auto',
    backgroundColor: '#ffffff',
    color: '#222222',
  },
  title: {
    display: 'block',
    paddingInline: pxToRem(16),
    paddingBlock: pxToRem(12),
    borderBottom: '1px solid #f0f0f0',
    fontWeight: 700,
    color: '#222222',
  },
  notification: {
    alignItems: 'flex-start',
    whiteSpace: 'normal',
    borderBottom: '1px solid #f5f5f5',
  },
  unread: {
    backgroundColor: '#fff5f2',
  },
  message: {
    display: 'block',
    whiteSpace: 'normal',
    overflowWrap: 'anywhere',
    color: '#222222',
  },
  date: {
    display: 'block',
    color: 'text.secondary',
    marginTop: pxToRem(4),
  },
  empty: {
    display: 'block',
    padding: pxToRem(24),
    textAlign: 'center',
    color: 'text.secondary',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    padding: pxToRem(24),
  },
} as const satisfies Record<string, SxProps<Theme>>
