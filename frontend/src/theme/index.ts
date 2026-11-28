/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { createTheme } from '@mui/material'
import { dialogCustomizations } from './customizations/dialog'
import { colors as colorsObj } from './colors'
import { Noto_Sans_JP, Noto_Color_Emoji } from 'next/font/google'
import { fontWeights } from './resources'
import { typographyCustomizations } from './customizations/typography'
import { iconCustomizations } from './customizations/icon'
import { cardCustomizations } from './customizations/card'
import { inputCustomizations } from './customizations/input'
import { tabCustomizations } from './customizations/tab'
import { dimensions } from './dimensions'
import { dividerCustomizations } from './customizations/divider'
import { switchCustomizations } from './customizations/switch'

// Initialize Noto Sans JP font and define its CSS variable
export const fontNotoSansJP = Noto_Sans_JP({
  subsets: ['cyrillic', 'latin', 'latin-ext'],
  variable: '--font-noto_sans_jp',
})

// Initialize Noto Color Emoji font and define its CSS variable
export const fontNotoEmoji = Noto_Color_Emoji({
  variable: '--font-noto_emoji',
  subsets: ['emoji'],
  weight: '400',
})

export const customMuiTheme = createTheme({
  components: {
    ...switchCustomizations,
    ...inputCustomizations,
    ...dialogCustomizations,
    ...typographyCustomizations,
    ...iconCustomizations,
    ...cardCustomizations,
    ...tabCustomizations,
    ...dividerCustomizations,
  },
  breakpoints: {
    values: dimensions.breakpoints,
  },
  palette: {
    primary: {
      main: colorsObj.primary.main,
    },
    error: {
      main: colorsObj.error.main,
    },
    success: {
      main: colorsObj.success.main,
    },
    warning: {
      main: colorsObj.warning.main,
    },
    text: {
      primary: colorsObj.text.primary,
      secondary: colorsObj.text.secondary,
      disabled: colorsObj.text.disabled,
    },
    divider: colorsObj.border.light,
  },
  typography: {
    // Native emoji fonts first so Safari renders color emoji; Noto is the cross-platform fallback
    fontFamily: `${fontNotoSansJP.style.fontFamily}, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', ${fontNotoEmoji.style.fontFamily}, sans-serif`,
    allVariants: {
      fontWeight: fontWeights.medium,
    },
  },
})

// ============================================================================
// Legacy Exports (deprecated - prefer colors.base.*)
// ============================================================================
export const gray = colorsObj.base.gray
export const brand = colorsObj.base.brand
