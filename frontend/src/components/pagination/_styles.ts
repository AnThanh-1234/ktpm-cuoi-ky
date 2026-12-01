import { StyleValue } from '@/shared/shared.styles'
import { pxToRem } from '@/shared/utils'
import { fontSizes, fontWeights } from '@/theme/resources'
import { Theme } from '@mui/material/styles'

export const styles = {
  previousArrow: { transform: 'rotate(180deg)' },
  pagination: () => ({
    justifyContent: 'center',
    display: 'flex',
    '& .MuiPagination-ul': {
      display: 'flex',
      alignItems: 'center',
      gap: pxToRem(8),
    },
    '& .MuiPaginationItem-root.MuiPaginationItem-ellipsis': {
      alignItems: 'center',
      justifyContent: 'center',
      border: 'none',
      background: 'transparent',
      color: '#757575',
    },
    '& .MuiPaginationItem-root': {
      display: 'flex',
      width: '36px',
      height: '36px',
      borderRadius: '2px',
      border: '1px solid #dcdcdc',
      background: '#ffffff',
      color: '#333333',
      minWidth: 'unset',
      margin: 0,
    },
    '& .MuiPaginationItem-page': {
      fontSize: fontSizes.sm,
      fontWeight: fontWeights.medium,
    },
    '& .MuiPaginationItem-root.Mui-selected': {
      background: '#ee4d2d',
      color: '#ffffff',
      border: '1px solid #ee4d2d',
    },
    '& .MuiPaginationItem-root:hover': {
      borderColor: '#ee4d2d',
      color: '#ee4d2d',
      background: '#fff8f6',
    },
    '& .MuiPaginationItem-root.Mui-selected:hover': {
      background: '#d73211',
      color: '#ffffff',
    },
    '& .MuiPaginationItem-previousNext': {
      border: '1px solid #dcdcdc',
      background: '#ffffff',
      color: '#555555',
      width: '36px',
      height: '36px',
      minWidth: 'unset',
      padding: 0,
      '&:hover': {
        borderColor: '#ee4d2d',
        color: '#ee4d2d',
        background: '#fff8f6',
      },
    },
    '& .MuiPaginationItem-icon': {
      display: 'block',
    },
  }),
} as const satisfies Record<string, StyleValue>
