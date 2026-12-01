/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { alpha } from '@mui/material'

// Base color palettes (primitives) - Shopee-inspired flat light ecommerce system
const baseColors = {
  gray: {
    100: '#222222',
    200: '#555555',
    300: '#757575',
    500: '#9e9e9e',
    700: '#dcdcdc',
    800: '#ebebeb',
    900: '#f5f5f5',
  },
  brand: {
    50: '#ffeee8',
    100: '#ffd8cc',
    200: '#ff9b7d',
    300: '#f56a47',
    400: '#ee4d2d',
    500: '#ee4d2d',
    600: '#e04223',
    700: '#d73211',
    800: '#c22a0d',
    900: '#ee4d2d',
  },
} as const

export const colors = {
  base: baseColors,

  primary: {
    main: '#ee4d2d',
    gradient: '#ee4d2d',
  },

  secondary: {
    main: '#ee4d2d',
    gradient: '#ee4d2d',
  },

  backgroundButtons: {
    primary: {
      main: '#ee4d2d',
    },
    secondary: {
      main: '#ffeee8',
    },
    danger: {
      main: '#dc2626',
    },
    warning: {
      main: '#ea580c',
    },
    ghost: {
      main: '#ffffff',
    },
    tertiary: {
      main: '#ffffff',
    },
  },

  normal: {
    main: '#222222',
    bg: '#f5f5f5',
    border: '#d9d9d9',
  },
  error: {
    main: '#d32f2f',
    bg: alpha('#d32f2f', 0.08),
    border: '#d32f2f',
    dark: '#b71c1c',
  },
  danger: {
    main: '#dc2626',
    bg: alpha('#dc2626', 0.08),
    border: '#dc2626',
    gradient: '#dc2626',
  },
  danger2: {
    main: '#dc2626',
    bg: alpha('#dc2626', 0.08),
    border: '#dc2626',
    gradient: '#dc2626',
  },
  success: {
    main: '#26aa99',
    bg: alpha('#26aa99', 0.1),
    approved: '#26aa99',
  },
  warning: {
    main: '#ea580c',
    bg: alpha('#ea580c', 0.08),
  },
  metaMask: {
    main: '#F6851B',
    bg: alpha('#F6851B', 0.08),
  },

  text: {
    primary: '#222222',
    secondary: '#757575',
    disabled: '#9e9e9e',
    white: '#FFFFFF',
    label: '#333333',
  },

  border: {
    default: '#dcdcdc',
    modal: '#e5e5e5',
    light: '#e8e8e8',
    disabled: '#ececec',
  },

  default: {
    placeholder: '#9e9e9e',
  },

  components: {
    body: {
      bg: '#f5f5f5',
      text: '#222222',
    },
    header: {
      bg: '#ee4d2d',
    },
    footer: {
      bg: '#ffffff',
    },
    upcoming: {
      bg: '#ffeee8',
    },
  },

  black: {
    black_1: '#ffffff',
  },

  greens: {
    neon: '#26aa99',
    neon_bg: alpha('#26aa99', 0.1),
  },

  red: {
    main: '#dc2626',
    bg: alpha('#dc2626', 0.1),
  },

  ranking: {
    gold: {
      main: '#d97706',
      bg: alpha('#d97706', 0.12),
    },
    silver: {
      main: '#64748b',
      bg: alpha('#64748b', 0.12),
    },
    bronze: {
      main: '#b45309',
      bg: alpha('#b45309', 0.12),
    },
  },
} as const
