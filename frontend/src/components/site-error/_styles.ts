/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { colors } from '@/theme/colors'
import { dimensions } from '@/theme/dimensions'
import { effects } from '@/theme/effects'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  layout: (theme: Theme) => ({
    overflowX: 'hidden',
    marginTop: 0,
    minHeight: `calc(100vh - ${dimensions.headerHeight})`,
    marginInline: 'auto',
    paddingBlock: pxToRem(64),
    paddingInline: pxToRem(20),

    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    gap: pxToRem(28),

    [theme.breakpoints.down('md')]: {
      marginTop: 0,
      paddingBlock: pxToRem(40),
      gap: pxToRem(24),
      minHeight: `calc(100vh - ${dimensions.headerHeightMobile} - var(--nudge-banner-height, 0px))`,
    },
    [theme.breakpoints.up('md')]: { maxWidth: 800 },
  }),
  code: (theme: Theme) => ({
    fontSize: pxToRem(128),
    color: colors.primary.main,
    fontWeight: 800,
    textAlign: 'center',
    lineHeight: '95%',
    [theme.breakpoints.down('md')]: {
      fontSize: pxToRem(88),
      lineHeight: '100%',
    },
  }),
  errorTitle: (theme: Theme) => ({
    fontSize: pxToRem(34),
    fontWeight: 700,
    color: colors.text.primary,
    textAlign: 'center',
    [theme.breakpoints.down('md')]: {
      fontSize: pxToRem(24),
      lineHeight: '120%',
    },
  }),
  errorDes: (_: Theme) => ({
    typography: 'c1',
    color: colors.text.secondary,
    lineHeight: '170%',
    letterSpacing: pxToRem(0.2),
    textAlign: 'center',
  }),
  groupButton: (theme: Theme) => ({
    display: 'flex',
    gap: pxToRem(16),
    width: '100%',
    justifyContent: 'center',
    [theme.breakpoints.down('sm')]: {
      flexDirection: 'column',
    },
  }),
  button: (theme: Theme) => ({
    width: pxToRem(233),
    [theme.breakpoints.down('sm')]: {
      width: '100%',
    },
  }),
  highlightBox: (_: Theme) => ({
    padding: pxToRem(24),
    borderRadius: '3px',
    border: '1px solid #e8e8e8',
    background: '#ffffff',
  }),
  f24: (_: Theme) => ({
    fontSize: pxToRem(20),
    fontWeight: 700,
    color: colors.text.primary,
  }),
  circle: (_: Theme) => ({
    position: 'relative',
    top: pxToRem(1),
    height: pxToRem(24),
    width: pxToRem(24),
    flexShrink: 0,
    background: colors.secondary.main,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: effects.borderRadius.full,
  }),
  circleIC: {
    height: pxToRem(14),
    width: pxToRem(14),
  },
  actionWrapper: (_: Theme) => ({
    flexDirection: 'row',
    gap: pxToRem(20),
    flex: 1,
    width: '100%',
    flexWrap: 'nowrap',
  }),
  actionItemWrapper: (_: Theme) => ({
    flex: 1,
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    minWidth: pxToRem(203),
    gap: pxToRem(20),
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s',
    '&:hover': {
      transform: 'translateY(-4px)',
    },
  }),
  action: (_: Theme) => ({
    height: pxToRem(50),
    width: pxToRem(50),
    borderRadius: '3px',
    justifyContent: 'center',
    alignItems: 'center',
    background: colors.primary.main,
  }),
  actionIcon: {
    height: pxToRem(24),
    width: pxToRem(24),
  },
} as const satisfies Record<string, SxProps<Theme>>
