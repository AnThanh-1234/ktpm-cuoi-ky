/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  footer: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderTop: '4px solid #ee4d2d',
    color: '#555555',
    marginTop: pxToRem(32),
  },
  inner: {
    maxWidth: pxToRem(1200),
    margin: '0 auto',
    padding: `${pxToRem(32)} ${pxToRem(16)} ${pxToRem(24)}`,
  },
  columns: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'repeat(2, minmax(0, 1fr))',
      md: 'repeat(4, minmax(0, 1fr))',
    },
    gap: pxToRem(24),
    paddingBottom: pxToRem(24),
    borderBottom: '1px solid #eeeeee',
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(8),
  },
  colTitle: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#222222',
    textTransform: 'uppercase',
    letterSpacing: '0.03em',
    marginBottom: pxToRem(4),
  },
  colItem: {
    fontSize: '0.82rem',
    color: '#666666',
    textDecoration: 'none',
    lineHeight: 1.5,
  },
  colLink: {
    fontSize: '0.82rem',
    color: '#666666',
    textDecoration: 'none',
    lineHeight: 1.5,
    '&:hover': {
      color: '#ee4d2d',
    },
  },
  badgeRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: pxToRem(6),
    marginTop: pxToRem(4),
  },
  payBadge: {
    display: 'inline-block',
    padding: `${pxToRem(3)} ${pxToRem(8)}`,
    border: '1px solid #e5e5e5',
    borderRadius: '2px',
    backgroundColor: '#fafafa',
    color: '#333333',
    fontSize: '0.74rem',
    fontWeight: 600,
  },
  bottomBar: {
    paddingTop: pxToRem(18),
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: pxToRem(8),
  },
  copyright: {
    fontSize: '0.8rem',
    color: '#757575',
  },
} as const satisfies Record<string, SxProps<Theme>>
