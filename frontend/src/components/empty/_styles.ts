/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  container: (_: Theme) => ({
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    width: '100%',
    alignItems: 'center',
  }),
} as const satisfies Record<string, SxProps<Theme>>
