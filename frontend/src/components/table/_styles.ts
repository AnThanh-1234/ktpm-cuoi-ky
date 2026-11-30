/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */

import { StyleValue } from '@/shared/shared.styles'
import { pxToRem } from '@/shared/utils'
import { colors } from '@/theme/colors'
import { Theme } from '@mui/material'

export const styles = {
  wrapper: (_: Theme) => ({
    width: '100%',
    overflowX: 'auto',
    pb: pxToRem(15),

    /* ===== Scrollbar ===== */
    '&::-webkit-scrollbar': {
      height: pxToRem(10),
    },
    '&::-webkit-scrollbar-track': {
      backgroundColor: '#535353',
      borderRadius: 100,
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: '#1E1E1E',
      borderRadius: 100,
    },
    scrollbarColor: '#535353 #1E1E1E',
  }),
  c: {
    whiteSpace: 'nowrap',
    typography: 'c3',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  tableContainer: (_: Theme) => ({}),
  table: (_: Theme, minWidth?: string | number) => ({
    minWidth: minWidth || 0,
    tableLayout: 'fixed',
  }),
  tableCell: (_: Theme, width?: string | number) => ({
    bgcolor: 'transparent',
    borderBottom: 'none',

    width: width,
  }),
  tableHead: (_: Theme) => ({ p: 0, pb: pxToRem(15), px: pxToRem(16) }),
  tableRow: (_: Theme) => ({ py: pxToRem(12), color: colors.text.white }),
  tableRowOdd: (_: Theme) => ({ bgcolor: '#0A0A0A' }),
  clickableRow: (_: Theme) => ({
    cursor: 'pointer',
    '& td': {
      transition: 'background-color 0.2s ease',
    },
    '&:hover td': {
      bgcolor: 'rgba(255, 255, 255, 0.08)',
    },
  }),
  iconCell: (_: Theme) => ({ pr: 0 }),
  icon: (_: Theme, isExpanded: boolean) => ({
    transform: isExpanded ? 'rotate(90deg)' : 'rotate(-90deg)',
    transition: 'transform 0.3s ease',
    display: 'inline-block',
  }),
  subRowCell: (_: Theme, isExpanded: boolean) => ({
    p: 0,
    border: 0,
    overflow: 'hidden',
    maxHeight: isExpanded ? 9999 : 0,
    transition: 'max-height 0.3s ease',
  }),
} as const satisfies Record<string, StyleValue>
