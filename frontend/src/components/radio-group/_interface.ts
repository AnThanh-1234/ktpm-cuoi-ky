/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { IOptionValue } from '@/shared/interfaces/share.interface'
import {
  SxProps,
  Theme,
  TypographyPropsVariantOverrides,
  TypographyVariant,
} from '@mui/material'
import { OverridableStringUnion } from '@mui/types'

export interface IRadioGroupProps<T extends IOptionValue = IOptionValue> {
  sx?: SxProps<Theme>
  sxLabelRow?: SxProps<Theme>
  label?: string
  value?: T
  data: T[]
  size?: number
  variantLabel?: OverridableStringUnion<
    TypographyVariant | 'inherit',
    TypographyPropsVariantOverrides
  >
  onChange?: (value: T) => void
  renderExtra?: (item: T) => React.ReactNode
}
