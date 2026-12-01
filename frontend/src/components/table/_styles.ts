/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */

import { StyleValue } from '@/shared/shared.styles'
import { pxToRem } from '@/shared/utils'
import { colors } from '@/theme/colors'
import { Theme } from '@mui/material'

export const styles = {
  wrapper: () => ({
    width: '100%',
    overflowX: 'auto',
    backgroundColor: '#ffffff',
    border: `1px solid ${colors.border.light}`,
    borderRadius: pxToRem(3),
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',

    '&::-webkit-scrollbar': {
      height: pxToRem(8),
    },
    '&::-webkit-scrollbar-track': {
      backgroundColor: '#f5f5f5',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: '#cccccc',
      borderRadius: 4,
    },
    scrollbarColor: '#cccccc #f5f5f5',
  }),
  c: {
    whiteSpace: 'nowrap',
    typography: 'c3',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  tableContainer: () => ({}),
  table: (_: Theme, minWidth?: string | number) => ({
    minWidth: minWidth || 0,
    tableLayout: 'fixed',
  }),
  tableCell: (_: Theme, width?: string | number) => ({
    bgcolor: 'transparent',
    borderBottom: '1px solid #f0f0f0',
    color: colors.text.primary,
    width: width,
  }),
  tableHead: () => ({
    py: pxToRem(12),
    px: pxToRem(16),
    backgroundColor: '#fafafa',
    color: '#666666',
    borderBottom: '1px solid #e8e8e8',
    fontWeight: 600,
  }),
  tableRow: () => ({ py: pxToRem(12), color: colors.text.primary }),
  tableRowOdd: () => ({ bgcolor: '#fcfcfc' }),
  clickableRow: () => ({
    cursor: 'pointer',
    '& td': {
      transition: 'background-color 0.15s ease',
    },
    '&:hover td': {
      bgcolor: '#fff8f6',
    },
  }),
  iconCell: (_: Theme) => ({ pr: 0 }),
  icon: (_: Theme, isExpanded: boolean) => ({
    transform: isExpanded ? 'rotate(90deg)' : 'rotate(-90deg)',
    transition: 'transform 0.2s ease',
    display: 'inline-block',
  }),
  subRowCell: (_: Theme, isExpanded: boolean) => ({
    p: 0,
    border: 0,
    overflow: 'hidden',
    maxHeight: isExpanded ? 9999 : 0,
    transition: 'max-height 0.25s ease',
  }),
} as const satisfies Record<string, StyleValue>
