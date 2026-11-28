/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { pxToRem } from '@/shared/utils'
import { fontWeights } from '@/theme/resources'
import { zIndex } from '@/theme/z-index'
import { alpha, SxProps, Theme } from '@mui/material/styles'

export const styles = {
  con: (_: Theme) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: pxToRem(10),
  }),
  logo: (_: Theme) => ({
    animation: 'spin 1.2s linear infinite',
    '@keyframes spin': {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' },
    },
  }),
  loadingContainer: (_: Theme) => ({
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: zIndex.modal + 1,
    background: alpha('#000', 0.5),
    backdropFilter: 'blur(10px)',
    pointerEvents: 'none',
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
  dialogPaper: {
    zIndex: zIndex.modal + 1,
    '& .MuiDialog-paper': {
      background: 'transparent',
      borderColor: 'transparent',
      boxShadow: 'none',
      overflow: 'hidden',
    },
  },
} as const satisfies Record<string, SxProps<Theme>>
