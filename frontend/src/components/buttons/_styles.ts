/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { SxProps, Theme } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { colors } from '@/theme/colors'
import { dimensions } from '@/theme/dimensions'
import { fontWeights } from '@/theme/resources'
import { effects } from '@/theme/effects'
import { ButtonType, ButtonSize } from '.'
import { pxToRem } from '@/shared/utils'

// Opacity when button acvitve
export const activOpacity = 0.6

/**
 * Get button style configuration based on buttonType
 */
const getButtonSize = (size: ButtonSize) => {
  switch (size) {
    case 'large':
      return {
        height: dimensions.buttonHeight.large,
      }
    case 'medium':
      return {
        height: dimensions.buttonHeight.medium,
      }
    case 'small':
      return {
        height: dimensions.buttonHeight.small,
      }
  }
}

/**
 * Get button style configuration based on buttonType
 */
const getButtonColors = (type: ButtonType) => {
  switch (type) {
    case 'primary':
      return {
        background: colors.backgroundButtons.primary.main,
        color: colors.text.white,
        active: `linear-gradient(90deg, ${alpha(
          colors.base.brand[400],
          activOpacity,
        )} 0%, ${alpha(colors.base.brand[900], activOpacity)} 100%)`,
        border: 'none',
      }
    case 'secondary':
      return {
        background: colors.backgroundButtons.secondary.main,
        color: colors.secondary.main,
        border: `2px solid ${colors.secondary.main}`,
      }
    case 'danger':
      return {
        background: colors.backgroundButtons.danger.main,
        color: colors.text.white,
        border: 'none',
      }
    case 'warning':
      return {
        background: colors.backgroundButtons.warning.main,
        color: colors.text.white,
        border: 'none',
      }
    case 'ghost':
      // return {
      //   background: colors.backgroundButtons.ghost.main,
      //   color: colors.text.white,
      //   border: `2px solid ${colors.base.gray[100]}`,
      // }
      // Update by style customer
      return {
        background: colors.backgroundButtons.tertiary.main,
        color: colors.text.white,
        border: `2px solid ${colors.backgroundButtons.tertiary.main}`,
      }
    case 'tertiary':
      return {
        background: colors.backgroundButtons.tertiary.main,
        color: colors.text.white,
        border: `2px solid ${colors.backgroundButtons.tertiary.main}`,
      }
  }
}

/**
 * Get SxProps for button based on buttonType
 * Follows pattern from dialog/input components
 */
export const getButtonSx = (
  buttonType: ButtonType,
  size: ButtonSize,
): SxProps<Theme> => {
  const config = getButtonColors(buttonType)
  const sizeConfig = getButtonSize(size)

  return {
    background: config.background,
    color: config.color,
    fontWeight: fontWeights.medium,
    border: config.border,
    height: sizeConfig.height,
    width: 'fit-content',
    paddingInline: pxToRem(20),
    borderRadius: effects.borderRadius.lg,
    textTransform: 'none',
    '&:hover': {
      '& .MuiTypography-root': {
        textDecoration: 'underline',
        textUnderlineOffset: '0.2rem',
      },
    },
    '&:active': {
      background: config.active || alpha(config.background, activOpacity),
    },
    '&.Mui-disabled': {
      backgroundColor: config.background,
      color: config.color,
      opacity: 0.4,
      '&:hover': {
        '& .MuiTypography-root': {
          textDecoration: 'none',
          textUnderlineOffset: '0',
        },
      },
      '&:active': { background: config.background },
    },
    '& .MuiButton-startIcon': {
      marginRight: pxToRem(10),
    },
    '&:disabled': {
      cursor: 'not-allowed',
      pointerEvents: 'auto',
    },
  }
}

export const styles = {
  // Button style generator
  getButtonSx,
} as const
