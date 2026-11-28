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
import { ResponsiveStyleValue } from '@mui/system'
import { Property } from 'csstype'
import { MouseEventHandler } from 'react'

export interface IEllipsisTooltipProps {
  title: string
  sx?: SxProps<Theme>
  variant?: OverridableStringUnion<
    TypographyVariant | 'inherit',
    TypographyPropsVariantOverrides
  >
  textAlign?: ResponsiveStyleValue<Property.TextAlign>
  onClick?: MouseEventHandler<HTMLElement>
  lineClamp?: number // Number of lines to show before truncating (default: 1)
}
