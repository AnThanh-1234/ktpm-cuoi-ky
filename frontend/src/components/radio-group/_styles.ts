/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  formControl: (_: Theme) => ({ display: 'flex' }),
  p0: {
    p: 0,
  },
  radioGroup: {
    gap: pxToRem(10),
  },
  radioItem: {
    m: 0,
    gap: pxToRem(10),
    alignItems: 'center',
  },
  radioItemWrapper: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  extraContent: {
    paddingLeft: pxToRem(34),
    marginTop: pxToRem(8),
    width: '100%',
  },
} as const satisfies Record<string, SxProps<Theme>>
