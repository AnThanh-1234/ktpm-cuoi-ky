/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Theme, Components } from '@mui/material/styles'
import { colors } from '../colors'
import { pxToRem } from '@/shared/utils'
import { fontSizes, fontWeights } from '../resources'

/**
 * Create custom component props for Typography
 * Instead of overriding h1, h2… → you extend your own variant.
 */
declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    s1: true
    s2: true
    s3: true
    s4: true
    s5: true
    s6: true
    t1: true
    t2: true
    t3: true
    t4: true
    t5: true
    t6: true
    c1: true
    c2: true
    c3: true
    c4: true
    c5: true
    c6: true
  }
}

/**
 * タイポグラフィ
 */
export const typography = {
  // 見出しサイズ(使用用途：TOPページなど)
  header: {
    72: { fontSize: pxToRem(72), fontWeight: fontWeights.bold },
    58: { fontSize: pxToRem(58), fontWeight: fontWeights.bold },
    44: { fontSize: pxToRem(44), fontWeight: fontWeights.bold },
    30: { fontSize: pxToRem(30), fontWeight: fontWeights.bold },
    16: { fontSize: pxToRem(16), fontWeight: fontWeights.bold },
    10: { fontSize: pxToRem(10), fontWeight: fontWeights.bold },
  },
  // 見出しサイズ(使用用途：下層)
  sub: {
    46: { fontSize: pxToRem(46), fontWeight: fontWeights.bold },
    38: { fontSize: pxToRem(38), fontWeight: fontWeights.bold },
    30: { fontSize: pxToRem(30), fontWeight: fontWeights.bold },
    26: { fontSize: pxToRem(26), fontWeight: fontWeights.bold },
    22: { fontSize: pxToRem(22), fontWeight: fontWeights.bold },
    18: { fontSize: pxToRem(18), fontWeight: fontWeights.bold },
  },
  // テキスト
  text: {
    18: { fontSize: fontSizes.lg, fontWeight: fontWeights.medium }, // t1
    16: { fontSize: fontSizes.md, fontWeight: fontWeights.medium }, // t2
    14: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium }, // t3
    12: { fontSize: fontSizes.xs, fontWeight: fontWeights.medium }, // t4
    10: { fontSize: fontSizes.xxs, fontWeight: fontWeights.medium }, // t5
    8: { fontSize: fontSizes.xxs, fontWeight: fontWeights.medium }, // t6
  },
  caption: {
    18: { fontSize: fontSizes.lg, fontWeight: fontWeights.regular },
    16: { fontSize: fontSizes.md, fontWeight: fontWeights.regular },
    14: { fontSize: fontSizes.sm, fontWeight: fontWeights.regular },
    12: { fontSize: fontSizes.xs, fontWeight: fontWeights.regular },
    10: { fontSize: fontSizes.xxs, fontWeight: fontWeights.regular },
    8: { fontSize: pxToRem(8), fontWeight: fontWeights.regular },
  },
} as const

export const typographyCustomizations: Components<Theme> = {
  MuiTypography: {
    // 見出しサイズ(使用用途：TOPページなど)
    styleOverrides: {
      h1: typography.header[72],
      h2: typography.header[58],
      h3: typography.header[44],
      h4: typography.header[30],
      h5: typography.header[16],
      h6: typography.header[10],
    },
    variants: [
      // 見出しサイズ(使用用途：下層)
      { props: { variant: 's1' }, style: typography.sub[46] },
      { props: { variant: 's2' }, style: typography.sub[38] },
      { props: { variant: 's3' }, style: typography.sub[30] },
      { props: { variant: 's4' }, style: typography.sub[26] },
      { props: { variant: 's5' }, style: typography.sub[22] },
      { props: { variant: 's6' }, style: typography.sub[18] },

      // テキスト
      { props: { variant: 't1' }, style: typography.text[18] },
      { props: { variant: 't2' }, style: typography.text[16] },
      { props: { variant: 't3' }, style: typography.text[14] },
      { props: { variant: 't4' }, style: typography.text[12] },
      { props: { variant: 't5' }, style: typography.text[10] },
      { props: { variant: 't6' }, style: typography.text[8] },

      { props: { variant: 'c1' }, style: typography.caption[18] },
      { props: { variant: 'c2' }, style: typography.caption[16] },
      { props: { variant: 'c3' }, style: typography.caption[14] },
      { props: { variant: 'c4' }, style: typography.caption[12] },
      { props: { variant: 'c5' }, style: typography.caption[10] },
      { props: { variant: 'c6' }, style: typography.caption[8] },
    ],
  },

  MuiFormLabel: {
    styleOverrides: {
      root: {
        ...typography.text[14],
        color: colors.text.label,
      },
    },
  },

  MuiInputBase: {
    styleOverrides: {
      root: {
        ...typography.text[14],
      },
    },
  },
}
