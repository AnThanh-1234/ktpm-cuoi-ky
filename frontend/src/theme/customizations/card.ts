/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Components, Theme } from '@mui/material'
import { effects } from '../effects'
import { colors } from '../colors'

export const cardCustomizations: Components<Theme> = {
  MuiCard: {
    styleOverrides: {
      root: {
        backgroundColor: '#222222',
        borderRadius: effects.borderRadius.md,
        boxShadow: 'none',
        border: `1px solid ${colors.border.default}`,
      },
    },
  },
}
