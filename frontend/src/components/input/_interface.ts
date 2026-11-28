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
import React, { ReactNode } from 'react'

export type InputType = 'primary' | 'secondary'
export interface IInputProps {
  label?: string | ReactNode
  id?: string
  isRequired?: boolean
  viewer?: boolean
  inputType?: InputType
  startIcon?: React.ReactNode
  type?:
    | React.InputHTMLAttributes<unknown>['type']
    | 'integer'
    | 'html'
    | 'alphanumeric'
  endIcon?: React.ReactNode
  fullWidth?: boolean
  value?: unknown
  name?: string
  onBlur?: () => void
  onEndEditing?: () => void
  onFocus?: () => void
  onChange?: (text: string) => void
  placeholder?: string
  msgError?: string
  showMsgError?: boolean
  autoComplete?: string
  maxLength?: number
  inputRef?: React.Ref<HTMLInputElement>
  sx?: SxProps<Theme>
  isSuccess?: boolean
  maxValue?: number
  minValue?: number

  /**
   * Number of rows to display when multiline option is set to true.
   */
  rows?: string | number
  /**
   * Maximum number of rows to display when multiline option is set to true.
   */
  maxRows?: string | number
  /**
   * Minimum number of rows to display when multiline option is set to true.
   */
  minRows?: string | number

  /**
   * If `true`, a `textarea` element is rendered instead of an input.
   * @default false
   */
  multiline?: boolean

  /**
   * Hints at the type of data that might be entered by the user while editing the element or its contents
   * @see {@link https://html.spec.whatwg.org/multipage/interaction.html#input-modalities:-the-inputmode-attribute}
   */
  inputMode?:
    | 'none'
    | 'text'
    | 'tel'
    | 'url'
    | 'email'
    | 'numeric'
    | 'decimal'
    | 'search'
    | undefined

  /**
   * If `true`, the component is disabled.
   * @default false
   */
  disabled?: boolean
  readonly?: boolean

  varianLabel?: OverridableStringUnion<
    TypographyVariant | 'inherit',
    TypographyPropsVariantOverrides
  >
  sxFormLabel?: SxProps<Theme>
}
