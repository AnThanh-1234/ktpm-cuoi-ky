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
        backgroundColor: '#ffffff',
        color: colors.text.primary,
        borderRadius: effects.borderRadius.md,
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
        border: `1px solid ${colors.border.light}`,
      },
    },
  },
}
