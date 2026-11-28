/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { StyleValue } from '@/shared/shared.styles'
import { pxToRem } from '@/shared/utils'
import { colors } from '@/theme/colors'
import { dimensions } from '@/theme/dimensions'
import { Theme } from '@mui/material/styles'

export const styles = {
  layout: (theme: Theme) => ({
    marginTop: dimensions.headerHeight,
    minHeight: `calc(100vh - ${dimensions.headerHeight})`,
    [theme.breakpoints.down('md')]: {
      marginTop: `calc(${dimensions.headerHeightMobile} + var(--nudge-banner-height, 0px))`,
      minHeight: `calc(100vh - ${dimensions.headerHeightMobile} - var(--nudge-banner-height, 0px))`,
    },
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingBottom: pxToRem(100),
  }),
  // Override applied when the global Header is hidden on a route.
  layoutHeaderHidden: {
    marginTop: dimensions.layoutOffsetWithoutHeader,
    minHeight: `calc(100vh - ${dimensions.layoutOffsetWithoutHeader})`,
  },
  header: (theme: Theme, isFull: boolean) => ({
    pt: pxToRem(70),
    pb: pxToRem(50),
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    [theme.breakpoints.down('md')]: {
      pt: pxToRem(40),
      pb: pxToRem(28),
    },
    ...(!isFull && {
      // padding mobile
      // paddingInline: pxToRem(20),

      // responsive
      [theme.breakpoints.up('md')]: { maxWidth: dimensions.contentMaxWidth },
      // padding mobile
      [theme.breakpoints.down(1100)]: { paddingInline: pxToRem(20) },
    }),
  }),
  content: (theme: Theme) => ({
    width: '100%',
    display: 'flex',
    flexDirection: 'column',

    // padding mobile
    // paddingInline: pxToRem(20),

    // responsive
    [theme.breakpoints.up('md')]: { maxWidth: dimensions.contentMaxWidth },

    // padding mobile
    [theme.breakpoints.down(1100)]: { paddingInline: pxToRem(20) },
  }),
  title: (theme: Theme) => ({
    fontSize: pxToRem(40),
    [theme.breakpoints.down('md')]: {
      fontSize: pxToRem(30),
    },
  }),
  subTitle: (_: Theme) => ({
    color: colors.secondary.main,
  }),
} as const satisfies Record<string, StyleValue>
