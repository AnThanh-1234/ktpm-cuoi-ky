/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { SxProps, Theme } from '@mui/material/styles'
import { pxToRem } from '@/shared/utils'
import { fontWeights } from '@/theme/resources'
import { effects } from '@/theme/effects'

export const CHECKBOX_SIZE_CONFIG = {
  small: { box: pxToRem(13), icon: 13, variant: 'c4' },
  medium: { box: pxToRem(20), icon: 20, variant: 'c3' },
  large: { box: pxToRem(30), icon: 30, variant: 'c2' },
} as const

export const styles = {
  control: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
    gap: pxToRem(8),
    position: 'relative',
    left: pxToRem(11),
    fontWeight: fontWeights.regular,
    '& .MuiFormControlLabel-label': {
      fontSize: {
        large: pxToRem(16),
        medium: pxToRem(14),
        small: pxToRem(12),
      },
    },
  },
  checkbox: {
    top: pxToRem(1.5),
    padding: 0,
    flexShrink: 0,
    width: pxToRem(24),
    height: pxToRem(24),
  },
  disable: {
    position: 'absolute',
    top: pxToRem(3),
    background: 'rgba(0,0,0,0.7)',
    pointerEvents: 'none',
    borderRadius: effects.borderRadius.sm,
  },
} as const satisfies Record<string, SxProps<Theme>>
