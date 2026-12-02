/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { SxProps, Theme } from '@mui/material'
import { colors } from '@/theme/colors'
import { fontWeights } from '@/theme/resources'
import { effects } from '@/theme/effects'
import { ButtonType, ButtonSize } from '.'
import { pxToRem } from '@/shared/utils'

export const activOpacity = 0.85

const getButtonSize = (size: ButtonSize) => {
  switch (size) {
    case 'large':
      return { height: 46, paddingInline: pxToRem(24) }
    case 'medium':
      return { height: 40, paddingInline: pxToRem(18) }
    case 'small':
      return { height: 34, paddingInline: pxToRem(14) }
  }
}

const getButtonColors = (type: ButtonType) => {
  switch (type) {
    case 'primary':
      return {
        background: colors.backgroundButtons.primary.main,
        hoverBg: '#d73211',
        color: colors.text.white,
        border: '1px solid #ee4d2d',
      }
    case 'secondary':
      return {
        background: colors.backgroundButtons.secondary.main,
        hoverBg: '#ffe2d8',
        color: colors.primary.main,
        border: `1px solid ${colors.primary.main}`,
      }
    case 'danger':
      return {
        background: colors.backgroundButtons.danger.main,
        hoverBg: '#b91c1c',
        color: colors.text.white,
        border: '1px solid #dc2626',
      }
    case 'warning':
      return {
        background: colors.backgroundButtons.warning.main,
        hoverBg: '#c2410c',
        color: colors.text.white,
        border: '1px solid #ea580c',
      }
    case 'ghost':
    case 'tertiary':
      return {
        background: '#ffffff',
        hoverBg: '#fafafa',
        color: '#333333',
        border: '1px solid #d9d9d9',
      }
  }
}

export const getButtonSx = (
  buttonType: ButtonType,
  size: ButtonSize,
): SxProps<Theme> => {
  const config = getButtonColors(buttonType)
  const sizeConfig = getButtonSize(size)

  return {
    backgroundColor: config.background,
    color: config.color,
    fontWeight: fontWeights.medium,
    border: config.border,
    height: sizeConfig.height,
    width: 'fit-content',
    paddingInline: sizeConfig.paddingInline,
    borderRadius: effects.borderRadius.md,
    textTransform: 'none',
    boxShadow: 'none',
    transition: 'background-color 150ms ease, border-color 150ms ease',
    '&:hover': {
      backgroundColor: config.hoverBg,
      boxShadow: 'none',
    },
    '&:active': {
      opacity: activOpacity,
    },
    '&.Mui-disabled': {
      backgroundColor: config.background,
      color: config.color,
      opacity: 0.45,
    },
    '& .MuiButton-startIcon': {
      marginRight: pxToRem(8),
    },
    '&:disabled': {
      cursor: 'not-allowed',
      pointerEvents: 'auto',
    },
  }
}

export const styles = {
  getButtonSx,
} as const
