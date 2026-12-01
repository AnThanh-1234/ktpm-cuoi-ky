/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { StyleValue } from '@/shared/shared.styles'
import { pxToRem } from '@/shared/utils'
import { colors } from '@/theme/colors'
import { Theme } from '@mui/material/styles'

export const styles = {
  layout: (theme: Theme) => ({
    marginTop: 0,
    minHeight: 'calc(100vh - 120px)',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingBottom: pxToRem(56),
    [theme.breakpoints.down('md')]: {
      paddingBottom: pxToRem(40),
    },
  }),
  layoutHeaderHidden: {
    marginTop: 0,
    minHeight: '100vh',
  },
  header: (theme: Theme, isFull: boolean) => ({
    pt: pxToRem(24),
    pb: pxToRem(16),
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: pxToRem(4),
    [theme.breakpoints.down('md')]: {
      pt: pxToRem(18),
      pb: pxToRem(12),
    },
    ...(!isFull && {
      maxWidth: pxToRem(1200),
      paddingInline: pxToRem(16),
    }),
  }),
  content: () => ({
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: pxToRem(1200),
    paddingInline: pxToRem(16),
  }),
  title: (theme: Theme) => ({
    fontSize: pxToRem(24),
    fontWeight: 700,
    color: colors.text.primary,
    [theme.breakpoints.down('md')]: {
      fontSize: pxToRem(20),
    },
  }),
  subTitle: () => ({
    color: colors.text.secondary,
    fontSize: pxToRem(14),
    fontWeight: 400,
  }),
} as const satisfies Record<string, StyleValue>
