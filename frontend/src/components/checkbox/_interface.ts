/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { TSize } from '@/shared/types/share.type'
import {
  SxProps,
  Theme,
  TypographyPropsVariantOverrides,
  TypographyVariant,
} from '@mui/material'
import { OverridableStringUnion } from '@mui/types'
import { ReactNode } from 'react'

export interface ICheckBoxProps {
  disable?: boolean
  checked?: boolean | null
  onChange?: (checked: boolean) => void
  label?: ReactNode
  size?: TSize
  variant?: OverridableStringUnion<
    TypographyVariant | 'inherit',
    TypographyPropsVariantOverrides
  >
  controlSx?: SxProps<Theme>
}
