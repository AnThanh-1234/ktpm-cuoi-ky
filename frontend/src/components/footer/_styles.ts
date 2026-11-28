/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  footer: {
    width: '100%',
    padding: `${pxToRem(24)} ${pxToRem(16)}`,
    textAlign: 'center',
    borderTop: '1px solid',
    borderColor: 'divider',
    color: 'text.secondary',
  },
} as const satisfies Record<string, SxProps<Theme>>
