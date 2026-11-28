/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { spacing } from '@/theme/resources'
import { SxProps, Theme } from '@mui/material'

export const styles = {
  content: {
    paddingBottom: pxToRem(20),
    textAlign: 'center',
  },
  // Dialog actions - centered
  actionsCenter: (theme: Theme) => ({
    display: 'flex',
    justifyContent: 'center',
    gap: spacing.md,
    pt: spacing.xl,
    px: 0,
    pb: 0,
    [theme.breakpoints.down('sm')]: {
      flexDirection: 'column',
      alignItems: 'center',
    },
  }),
  rightBtn: (theme: Theme) => ({
    width: '45%',
    [theme.breakpoints.down('sm')]: {
      width: '100%',
    },
  }),
  leftBtn: (theme: Theme) => ({
    width: '100%',
    [theme.breakpoints.down('sm')]: {},
  }),
  titleCenterStyle: {
    position: 'absolute',
    left: 0,
    right: -1,
    pointerEvents: 'none',
  },
  hiddenTitle: { visibility: 'hidden', pointerEvents: 'none' },
} as const satisfies Record<string, SxProps<Theme>>
