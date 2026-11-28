/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Components, Theme } from '@mui/material'

export const dialogCustomizations: Components<Theme> = {
  MuiDialog: {
    defaultProps: {
      disableScrollLock: false,
    },
    styleOverrides: {
      paper: {
        backgroundColor: '#222222',
        backgroundImage: 'none',
        // MUI 7.3 focuses the paper on open; hide the ring it draws after a reload
        outline: 0,
      },
    },
  },
}
