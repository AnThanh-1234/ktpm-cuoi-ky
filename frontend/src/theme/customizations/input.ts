/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { Components, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { pxToRem } from '@/shared/utils'
import { outlinedInputClasses } from '@mui/material/OutlinedInput'
import { effects } from '../effects'
import { colors } from '../colors'
import { fontWeights } from '../resources'
import { typography } from './typography'

export const inputCustomizations: Components<Theme> = {
  MuiOutlinedInput: {
    styleOverrides: {
      root: () => ({
        display: 'flex',
        flex: 1,
        padding: 0,
        height: pxToRem(42),
        minHeight: pxToRem(42),
        boxSizing: 'border-box',
        borderRadius: effects.borderRadius.sm,
        border: `1px solid ${colors.border.default}`,
        backgroundColor: '#ffffff',
        color: colors.text.primary,
        transition: 'border-color 120ms ease-in',

        '& .MuiInputBase-input': {
          color: colors.text.primary,
          '&::placeholder': {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            color: '#9e9e9e',
            opacity: 1,
          },
          '&:-webkit-autofill': {
            WebkitTextFillColor: `${colors.text.primary} !important`,
            transition: 'background-color 600000s 0s, color 600000s 0s',
          },
        },

        '&:hover': {
          borderColor: '#b5b5b5',
        },

        [`&.${outlinedInputClasses.focused}`]: {
          outline: `2px solid ${alpha(colors.primary.main, 0.16)}`,
          borderColor: colors.primary.main,
        },

        [`&.${outlinedInputClasses.disabled}`]: {
          backgroundColor: '#f5f5f5',
          borderColor: colors.border.disabled,
          cursor: 'not-allowed',
          opacity: 0.75,
          [`&.${outlinedInputClasses.disabled}:hover`]: {
            borderColor: colors.border.disabled,
          },
        },

        [`&.${outlinedInputClasses.error}`]: {
          border: `1px solid ${colors.error.main} !important`,
        },

        [`&.${outlinedInputClasses.error}:hover`]: {
          borderColor: `${colors.error.main} !important`,
        },

        [`&.${outlinedInputClasses.error}.${outlinedInputClasses.focused}`]: {
          outline: `2px solid ${alpha(colors.error.main, 0.16)} !important`,
          borderColor: `${colors.error.main} !important`,
        },
      }),
      notchedOutline: { border: 'none' },
      input: {
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        height: '100%',
        display: 'flex',
        boxSizing: 'border-box',
        padding: '0 12px',
        ...typography.text[14],
      },
      inputMultiline: {
        padding: '10px 12px',
        display: 'flex',
        boxSizing: 'border-box',
        ...typography.text[14],
      },
    },
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: {
        color: colors.error.main,
        marginLeft: 0,
        marginTop: pxToRem(6),
        fontSize: pxToRem(12),
        fontWeight: fontWeights.regular,
      },
    },
  },
  MuiSelect: {
    styleOverrides: {
      icon: {
        color: '#666666',
      },
    },
  },
  MuiMenu: {
    styleOverrides: {
      paper: {
        backgroundColor: '#ffffff',
        color: colors.text.primary,
        border: `1px solid ${colors.border.light}`,
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
        borderRadius: effects.borderRadius.md,
      },
      list: {
        paddingTop: pxToRem(4),
        paddingBottom: pxToRem(4),
      },
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: {
        ...typography.text[14],
        color: colors.text.primary,
        '&.Mui-selected': {
          backgroundColor: '#ffeee8 !important',
          color: colors.primary.main,
        },
        '&:hover': { backgroundColor: '#fafafa' },
      },
    },
  },
  MuiFormControlLabel: {
    styleOverrides: {
      root: {
        width: 'fit-content',
      },
      label: {
        ...typography.caption[12],
        color: colors.text.primary,
      },
    },
  },
}
