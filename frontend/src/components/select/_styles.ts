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
  formLabel: (_: Theme) => ({
    color: colors.text.label,
  }),
  startIcon: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  select: (_: Theme, selectType: SelectType) => ({
    ...(selectType === 'secondary' && {
      borderRadius: effects.borderRadius.full,
      backgroundColor: '#222',
      ...typography.text[16],
      paddingInline: pxToRem(15),
      paddingRight: 0,
      paddingLeft: pxToRem(15),
      '& .MuiSelect-select': {
        height: `${pxToRem(50)} !important`,
        paddingRight: pxToRem(25),
        paddingLeft: 0,
      },
    }),
    '&.Mui-disabled': {
      backgroundColor: '#1E1E1E !important',
      color: '#FFFFFF !important',
      WebkitTextFillColor: '#000000CC !important',
      border: '1px solid #333333 !important',
      '& .MuiSelect-icon': {
        color: '#FFFFFF !important',
      },
    },
  }),

  paper: (_: Theme, selectType: SelectType) => ({
    ...(selectType === 'secondary' && {
      backgroundColor: '#222',
    }),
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
