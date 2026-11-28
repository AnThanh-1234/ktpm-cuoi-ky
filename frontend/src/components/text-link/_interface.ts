/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import {
  LinkProps,
  SxProps,
  Theme,
  TypographyPropsVariantOverrides,
  TypographyVariant,
} from '@mui/material'
import { OverridableStringUnion } from '@mui/types'

export interface ITextLinkProps extends LinkProps {
  label: string
  disable?: boolean
  sx?: SxProps<Theme>
  type?: TextLinkType
  boxSx?: SxProps<Theme>
  variant?: OverridableStringUnion<
    TypographyVariant | 'inherit',
    TypographyPropsVariantOverrides
  >
  onClick?: (e: React.MouseEvent) => void
}

export type TextLinkType = 'primary' | 'secondary'
