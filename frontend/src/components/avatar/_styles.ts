/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { SxProps, Theme } from '@mui/material/styles'
import { pxToRem } from '@/shared/utils'

export const styles = {
  avatar: {
    width: pxToRem(40),
    height: pxToRem(40),
  },
} as const satisfies Record<string, SxProps<Theme>>
