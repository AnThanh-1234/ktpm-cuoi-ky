/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { fontWeights } from '@/theme/resources'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  container: (_: Theme) => ({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: 'auto',
    flex: 1,
  }),

  card: (theme: Theme) => ({
    padding: theme.spacing(5),
    textAlign: 'center',
    width: '100%',
    height: '100%',
  }),

  icon: (theme: Theme) => ({
    fontSize: 50,
    color: theme.palette.text.disabled,
  }),

  title: (theme: Theme) => ({
    fontSize: '1.5rem', // ~24px
    fontWeight: fontWeights.bold,
    color: theme.palette.text.primary,
    letterSpacing: '0.5px',
  }),

  text: (theme: Theme) => ({
    fontSize: '0.9375rem', // ~15px
    color: theme.palette.text.secondary,
    fontWeight: fontWeights.medium,
  }),

  status: (theme: Theme) => ({
    marginTop: theme.spacing(2.5),
    fontSize: '0.875rem', // ~14px
    color: theme.palette.text.disabled,
    fontStyle: 'italic',
  }),
} as const satisfies Record<string, SxProps<Theme>>
