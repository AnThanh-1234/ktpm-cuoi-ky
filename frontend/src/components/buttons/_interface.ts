/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import {
  SxProps,
  Theme,
  TypographyPropsVariantOverrides,
  TypographyVariant,
} from '@mui/material'
import { OverridableStringUnion } from '@mui/types'
import { MouseEventHandler } from 'react'

export type ButtonType =
  'primary' | 'secondary' | 'danger' | 'warning' | 'ghost' | 'tertiary'

export type ButtonSize = 'large' | 'medium' | 'small'

export interface IButtonProps {
  children?: React.ReactNode
  type?: ButtonType
  htmlType?: 'button' | 'submit' | 'reset'
  size?: ButtonSize
  onClick?: MouseEventHandler<HTMLButtonElement> | undefined
  onMouseDown?: MouseEventHandler<HTMLButtonElement> | undefined
  hoverTooltip?: string
  disabled?: boolean
  startIcon?: React.ReactNode
  endIcon?: React.ReactNode
  sx?: SxProps<Theme>
  sxTitle?: SxProps<Theme>
  variant?: OverridableStringUnion<
    TypographyVariant | 'inherit',
    TypographyPropsVariantOverrides
  >
}
