/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Components, Theme } from '@mui/material'
import { colors } from '../colors'
import { pxToRem } from '@/shared/utils'

export const iconCustomizations: Components<Theme> = {
  MuiSvgIcon: {
    styleOverrides: {
      root: {
        color: colors.base.gray[100],
        fontSize: pxToRem(18),
      },
    },
  },
}
