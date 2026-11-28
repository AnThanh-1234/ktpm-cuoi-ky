import { StyleValue } from '@/shared/shared.styles'
import { pxToRem } from '@/shared/utils'
import { fontSizes, fontWeights } from '@/theme/resources'
import { Theme } from '@mui/material/styles'

export const styles = {
  previousArrow: { transform: 'rotate(180deg)' },
  pagination: (_: Theme) => ({
    justifyContent: 'center',
    display: 'flex',
    '& .MuiPagination-ul': {
      display: 'flex',
      alignItems: 'center',
      gap: pxToRem(20),
    },
    '& .MuiPaginationItem-root.MuiPaginationItem-ellipsis': {
      alignItems: 'center',
      justifyContent: 'center',
    },
    '& .MuiPaginationItem-root': {
      display: 'flex',
      width: '40px',
      height: '40px',
      borderRadius: '2px',
      border: '1px solid #FFF',
      background: 'rgba(255, 255, 255, 0.08)',
      color: '#FFF',
      minWidth: 'unset',
      margin: 0,
    },
    '& .MuiPaginationItem-page': {
      fontSizes: fontSizes.md,
      fontWeights: fontWeights.medium,
    },
    /* ===== Item ACTIVE ===== */
    '& .MuiPaginationItem-root.Mui-selected': {
      background: '#FFF',
      color: '#000',
      border: '1px solid #FFF',
    },
    /* ===== Hover ===== */
    '& .MuiPaginationItem-root:hover': {
      background: 'rgba(255, 255, 255, 0.16)',
    },
    '& .MuiPaginationItem-root.Mui-selected:hover': {
      background: '#FFF',
    },
    /* ===== Arrow ===== */
    '& .MuiPaginationItem-previousNext': {
      border: 'none',
      background: 'transparent !important',
      width: 'auto',
      height: 'auto',
      minWidth: 'unset',
      padding: 1,
      '&:hover': { background: 'transparent' },
    },
    '& .MuiPaginationItem-icon': {
      display: 'block',
    },
  }),
} as const satisfies Record<string, StyleValue>
