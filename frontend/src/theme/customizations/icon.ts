/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Components, Theme } from '@mui/material'
import { pxToRem } from '@/shared/utils'

export const iconCustomizations: Components<Theme> = {
  MuiSvgIcon: {
    styleOverrides: {
      root: {
        color: 'inherit',
        fontSize: pxToRem(18),
      },
    },
  },
}
