/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { colors } from '@/theme/colors'
import { SxProps, Theme } from '@mui/material/styles'
import { TextLinkType } from '.'

export const styles = {
  commonStyles: {
    color: colors.primary.main,
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
    textDecorationThickness: '1px',
  },
  container: {
    display: 'flex',
    width: '100%',
    justifyContent: 'center',
  },
  disabled: {
    cursor: 'not-allowed',
    opacity: 0.6,
    '&:hover': {
      opacity: 0.6,
    },
  },
} as const satisfies Record<string, SxProps<Theme>>

const getTextColors = (type: TextLinkType) => {
  switch (type) {
    case 'primary':
      return {
        color: '#8E8E93',
      }
    case 'secondary':
      return {
        color: colors.primary.main,
      }
  }
}

export const getTextLinkSx = (type: TextLinkType): SxProps<Theme> => {
  const config = getTextColors(type)
  return {
    verticalAlign: 'baseline',
    cursor: 'pointer',
    color: config.color,
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    transition: 'color 0.2s ease, opacity 0.2s ease',
    ...(type === 'primary' && {
      '&:hover': { opacity: 0.8 },
    }),

    ...(type === 'secondary' && {
      '&:hover': { color: '#d73211' },
      '&:active': { color: '#b5280d' },
    }),
  }
}
