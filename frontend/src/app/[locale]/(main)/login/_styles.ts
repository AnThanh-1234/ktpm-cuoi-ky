/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { authStyles } from '@/shared/shared.styles'
import { toPercent } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  ...authStyles,
  loginButton: authStyles.mainButton,
  forgotPass: {
    textAlign: 'right',
    lineHeight: toPercent(175),
    letterSpacing: toPercent(4),
    width: 'fit-content',
    alignSelf: 'flex-end',
  },
} as const satisfies Record<string, SxProps<Theme>>
