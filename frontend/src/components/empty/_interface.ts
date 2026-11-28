/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
import {
  SxProps,
  Theme,
  TypographyPropsVariantOverrides,
  TypographyVariant,
} from '@mui/material'
import { OverridableStringUnion } from '@mui/types'

export interface IEmptyProps {
  message?: string | null
  sx?: SxProps<Theme>
  fontSize?: number
  variant?: OverridableStringUnion<
    TypographyVariant | 'inherit',
    TypographyPropsVariantOverrides
  >
}
