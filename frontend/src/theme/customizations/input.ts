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
        height: pxToRem(45),
        minHeight: pxToRem(45),
        boxSizing: 'border-box',
        borderRadius: effects.borderRadius.md,
        border: `1px solid ${colors.border.default}`,
        backgroundColor: '#000',
        transition: 'border 120ms ease-in',

        '& .MuiInputBase-input': {
          '&::placeholder': {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            color: '#A0A0A0',
          },
          '&:-webkit-autofill': {
            WebkitTextFillColor: `${colors.text.primary} !important`,
            transition: 'background-color 600000s 0s, color 600000s 0s',
          },
        },

        // Hover
        '&:hover': {
          borderColor: colors.secondary.main,
        },

        // Focus
        [`&.${outlinedInputClasses.focused}`]: {
          outline: `3px solid ${alpha(colors.secondary.main, 0.5)}`,
          borderColor: colors.secondary.main,
        },

        // ❌ Disabled state
        [`&.${outlinedInputClasses.disabled}`]: {
          backgroundColor: 'rgba(0, 0, 0, 0.80)',
          borderColor: colors.border.disabled,
          cursor: 'not-allowed',
          opacity: 0.6,

          // ❌ Disabled + hover
          [`&.${outlinedInputClasses.disabled}:hover`]: {
            borderColor: colors.border.disabled,
          },
        },

        // Error state
        [`&.${outlinedInputClasses.error}`]: {
          border: `1px solid ${colors.error.main} !important`,
        },

        // Error + hover
        [`&.${outlinedInputClasses.error}:hover`]: {
          borderColor: `${colors.error.main} !important`,
        },

        [`&.${outlinedInputClasses.error}.${outlinedInputClasses.focused}`]: {
          outline: `3px solid ${alpha(colors.error.main, 0.5)} !important`,
          borderColor: `${colors.error.main} !important`,
        },
      }),
      // Remove default outline notch
      notchedOutline: { border: 'none' },
      // Input inside
      input: {
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        height: '100%',
        display: 'flex',
        boxSizing: 'border-box',
        padding: '0 10px',
        ...typography.text[14],
      },
      inputMultiline: {
        padding: '10px',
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
        marginTop: pxToRem(10),
        fontSize: pxToRem(12),
        fontWeight: fontWeights.regular,
      },
    },
  },
  MuiSelect: {
    styleOverrides: {
      icon: {
        color: colors.base.gray[100],
      },
    },
  },
  MuiMenu: {
    styleOverrides: {
      paper: {
        backgroundColor: '#000',
      },
      list: {
        paddingTop: 0,
        paddingBottom: 0,
      },
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: {
        ...typography.text[14],
        '&.Mui-selected': { backgroundColor: '#333 !important' },
        '&:hover': { backgroundColor: '#444' },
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
      },
    },
  },
}
