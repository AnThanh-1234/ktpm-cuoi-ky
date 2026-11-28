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
    marginTop: dimensions.headerHeight,
    minHeight: `calc(100vh - ${dimensions.headerHeight})`,
    marginInline: 'auto',
    paddingBlock: pxToRem(100),
    paddingInline: pxToRem(20),

    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
    gap: pxToRem(40),

    [theme.breakpoints.down('md')]: {
      marginTop: `calc(${dimensions.headerHeightMobile} + var(--nudge-banner-height, 0px))`,
      paddingBlock: pxToRem(40),
      gap: pxToRem(32),
      minHeight: `calc(100vh - ${dimensions.headerHeightMobile} - var(--nudge-banner-height, 0px))`,
    },
    [theme.breakpoints.up('md')]: { maxWidth: 800 },
  }),
  code: (theme: Theme) => ({
    fontSize: pxToRem(160),
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: '93.75%',
    [theme.breakpoints.down('md')]: {
      fontSize: pxToRem(100),
      lineHeight: '100%',
    },
  }),
  errorTitle: (theme: Theme) => ({
    fontSize: pxToRem(44),
    color: colors.text.white,
    textAlign: 'center',
    [theme.breakpoints.down('md')]: {
      fontSize: pxToRem(30),
      lineHeight: '100%',
    },
  }),
  errorDes: (theme: Theme) => ({
    typography: 'c1',
    lineHeight: '170%',
    letterSpacing: pxToRem(0.72),
    textAlign: 'center',
  }),
  groupButton: (theme: Theme) => ({
    display: 'flex',
    gap: pxToRem(20),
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
    padding: pxToRem(25),
    borderRadius: '8px',
    border: '1px solid rgba(0, 187, 255, 0.20)',
    background: 'rgba(0, 187, 255, 0.05)',
  }),
  f24: (_: Theme) => ({
    fontSize: pxToRem(24),
    color: colors.text.white,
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
    borderRadius: '10px',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(90deg, #0BF 0%, #118AE6 99.99%)',
  }),
  actionIcon: {
    height: pxToRem(24),
    width: pxToRem(24),
  },
} as const satisfies Record<string, SxProps<Theme>>
