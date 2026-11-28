/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { authStyles } from '@/shared/shared.styles'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  ...authStyles,
  submitButton: authStyles.mainButton,
} as const satisfies Record<string, SxProps<Theme>>
