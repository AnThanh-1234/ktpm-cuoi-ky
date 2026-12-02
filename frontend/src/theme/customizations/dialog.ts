/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Components, Theme } from '@mui/material'
import { colors } from '../colors'

export const dialogCustomizations: Components<Theme> = {
  MuiDialog: {
    defaultProps: {
      disableScrollLock: false,
    },
    styleOverrides: {
      paper: {
        backgroundColor: '#ffffff',
        color: colors.text.primary,
        backgroundImage: 'none',
        boxShadow: '0 8px 28px rgba(0, 0, 0, 0.14)',
        border: `1px solid ${colors.border.modal}`,
        outline: 0,
      },
    },
  },
}
