/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  container: {
    width: '100%',
    maxWidth: pxToRem(980),
    mx: 'auto',
    py: pxToRem(16),
  },
  card: {
    p: pxToRem(20),
    borderRadius: '3px',
    border: '1px solid #e8e8e8',
    backgroundColor: '#ffffff',
  },
  qtyBox: {
    display: 'inline-flex',
    alignItems: 'center',
    border: '1px solid #dcdcdc',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  qtyBtn: {
    minWidth: pxToRem(32),
    height: pxToRem(32),
    p: 0,
    borderRadius: 0,
    color: '#222222',
    '&:hover': {
      backgroundColor: '#fafafa',
    },
  },
  qtyValue: {
    minWidth: pxToRem(38),
    textAlign: 'center',
    fontWeight: 600,
    borderLeft: '1px solid #e5e5e5',
    borderRight: '1px solid #e5e5e5',
    lineHeight: pxToRem(32),
    color: '#222222',
  },
  lineTotal: {
    minWidth: pxToRem(120),
    textAlign: { xs: 'left', sm: 'right' },
    fontWeight: 700,
    color: '#ee4d2d',
  },
  summaryCard: {
    p: pxToRem(20),
    borderRadius: '3px',
    border: '1px solid #e8e8e8',
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: { xs: 'column', sm: 'row' },
    alignItems: { xs: 'flex-start', sm: 'center' },
    justifyContent: 'space-between',
    gap: pxToRem(16),
  },
  subtotalAmount: {
    color: '#ee4d2d',
    fontWeight: 700,
  },
} as const satisfies Record<string, SxProps<Theme>>
