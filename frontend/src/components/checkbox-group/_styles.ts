/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { SxProps, Theme } from '@mui/material/styles'
import { pxToRem } from '@/shared/utils'
import { colors } from '@/theme/colors'
import { fontWeights } from '@/theme/resources'

export const styles = {
  control: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
    gap: pxToRem(8),
    position: 'relative',
    left: pxToRem(11),
    fontWeight: fontWeights.regular,
    '& .MuiFormControlLabel-label': {
      fontSize: {
        large: pxToRem(16),
        medium: pxToRem(14),
        small: pxToRem(12),
      },
    },
    '&.Mui-disabled': {
      opacity: 0.5,
    },
  },
  checkboxGroup: {
    display: 'flex',
    flexDirection: 'row',
    gap: pxToRem(20),
  },
  checkbox: {
    top: pxToRem(1.5),
    padding: 0,
    flexShrink: 0,
    width: pxToRem(24),
    height: pxToRem(24),
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(4),
  },
  labelWrapper: {
    // No fixed width - label sits above input
  },
  errorMessage: {
    color: colors.error.main,
    fontSize: pxToRem(12),
    mt: pxToRem(4),
  },
  errorMessageNoLabel: {
    color: colors.error.main,
    fontSize: pxToRem(12),
    mt: pxToRem(4),
  },
  requiredAterisk: {
    color: colors.error.main,
    fontSize: pxToRem(18),
  },
} as const satisfies Record<
  string,
  SxProps<Theme> | ((theme: Theme) => SxProps<Theme>)
>
