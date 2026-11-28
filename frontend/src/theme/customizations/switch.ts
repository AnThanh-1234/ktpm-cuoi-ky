/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { Components, Theme } from '@mui/material'
import { colors } from '../colors'
import { pxToRem } from '@/shared/utils'

export const switchCustomizations: Components<Theme> = {
  MuiSwitch: {
    styleOverrides: {
      root: {
        width: pxToRem(64),
        height: pxToRem(32),
        padding: 0,
        '& .MuiSwitch-switchBase': {
          padding: pxToRem(4),
          transitionDuration: '300ms',

          '&.Mui-disabled': {
            opacity: 0.7,
          },

          '&.Mui-checked': {
            transform: `translateX(${pxToRem(32)})`,
            color: colors.text.white,

            '& + .MuiSwitch-track': {
              backgroundColor: colors.base.brand[50],
              opacity: 1,
              border: 0,
            },
          },
        },

        '&& .MuiSwitch-switchBase.Mui-disabled + .MuiSwitch-track': {
          opacity: 0.7,
        },

        '& .MuiSwitch-thumb': {
          width: pxToRem(24),
          height: pxToRem(24),
          borderRadius: '50%',
          backgroundColor: colors.text.white,
          boxShadow: `0 ${pxToRem(2)} ${pxToRem(4)} 0 rgb(0 35 11 / 20%)`,
        },

        '& .MuiSwitch-track': {
          borderRadius: pxToRem(16),
          opacity: 1,
          transition: 'background-color 500ms',
          backgroundColor: '#A0A0A0',
        },
      },
    },
  },
}
