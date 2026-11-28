/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { colors } from '@/theme/colors'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  placeholderBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    bgcolor: '#000',
    borderRadius: '5px',
    border: `1px solid ${colors.border.default}`,
    width: '100%',
    height: '100%',
  },
  logoWrapper: {
    width: '60%',
    height: '60%',
    maxWidth: pxToRem(150),
    maxHeight: pxToRem(150),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',

    '& svg': {
      width: '100%',
      height: '100%',
      objectFit: 'contain',
    },
  },
} as const satisfies Record<string, SxProps<Theme>>
