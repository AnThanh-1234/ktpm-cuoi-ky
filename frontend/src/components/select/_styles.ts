/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { StyleValue } from '@/shared/shared.styles'
import { pxToRem } from '@/shared/utils'
import { colors } from '@/theme/colors'
import { Theme } from '@mui/material/styles'
import { SelectType } from '.'
import { effects } from '@/theme/effects'
import { typography } from '@/theme/customizations/typography'
import { fontWeights } from '@/theme/resources'

export const styles = {
  itemMenu: {
    display: 'flex',
    gap: pxToRem(10),
    alignItems: 'center',
    overflow: 'hidden',
  },
  formLabel: () => ({
    color: colors.text.label,
  }),
  startIcon: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  select: (_: Theme, selectType: SelectType) => ({
    ...(selectType === 'secondary' && {
      borderRadius: effects.borderRadius.md,
      backgroundColor: '#ffffff',
      ...typography.text[14],
      paddingInline: pxToRem(12),
      paddingRight: 0,
      '& .MuiSelect-select': {
        height: `${pxToRem(42)} !important`,
        paddingRight: pxToRem(25),
        paddingLeft: 0,
      },
    }),
    '&.Mui-disabled': {
      backgroundColor: '#f5f5f5 !important',
      color: '#9e9e9e !important',
      WebkitTextFillColor: '#9e9e9e !important',
      border: '1px solid #e5e5e5 !important',
      '& .MuiSelect-icon': {
        color: '#9e9e9e !important',
      },
    },
  }),
  paper: (_: Theme, _selectType?: SelectType) => ({
    backgroundColor: '#ffffff',
  }),
  loadingDot: {
    display: 'inline-block',
    fontSize: pxToRem(16),
    fontWeight: fontWeights.bold,
    animation: 'wave 1.4s ease-in-out infinite',
    '@keyframes wave': {
      '0%, 60%, 100%': {
        transform: `translateY(${pxToRem(-4)})`,
      },
      '30%': {
        transform: `translateY(${pxToRem(-8)})`,
      },
    },
  },
} as const satisfies Record<string, StyleValue>
