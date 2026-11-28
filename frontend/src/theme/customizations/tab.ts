/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Components, Theme } from '@mui/material'
import { colors } from '../colors'
import { pxToRem } from '@/shared/utils'
import { typography } from './typography'
import { fontSizes } from '../resources'

export const tabCustomizations: Components<Theme> = {
  MuiTabs: {
    styleOverrides: {
      root: {
        minHeight: pxToRem(35),
      },
      indicator: {
        backgroundColor: colors.secondary.main,
        height: 2,
        borderRadius: 0,
      },
    },
  },
  MuiTab: {
    styleOverrides: {
      root: {
        ...typography.text[16],
        fontSize: fontSizes.md,
        color: colors.base.gray[100],
        minHeight: pxToRem(35),
        borderBottom: `2px solid ${colors.base.gray[100]}`,
        '&.Mui-selected': {
          color: colors.secondary.main,
          borderBottom: 'none',
        },
      },
    },
  },
}
