/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Components, Theme } from '@mui/material'

export const dividerCustomizations: Components<Theme> = {
  MuiDivider: {
    styleOverrides: {
      root: {
        borderBottomWidth: '0.5px',
      },
    },
  },
}
