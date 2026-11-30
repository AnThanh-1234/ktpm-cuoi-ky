/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(24),
    paddingBlock: pxToRem(24),
  },
  layout: {
    display: 'grid',
    gap: pxToRem(32),
    gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' },
  },
  gallery: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(12),
  },
  imageBox: {
    width: '100%',
    aspectRatio: '4 / 3',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'action.hover',
    color: 'text.secondary',
    fontSize: pxToRem(72),
    borderRadius: pxToRem(8),
    overflow: 'hidden',
    '& img': { width: '100%', height: '100%', objectFit: 'cover' },
  },
  thumbs: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: pxToRem(8),
  },
  thumb: {
    width: pxToRem(68),
    height: pxToRem(68),
    borderRadius: pxToRem(6),
    overflow: 'hidden',
    border: '2px solid transparent',
    padding: 0,
    background: 'transparent',
    cursor: 'pointer',
    '& img': { width: '100%', height: '100%', objectFit: 'cover' },
  },
  thumbActive: {
    borderColor: 'primary.main',
  },
  info: { display: 'flex', flexDirection: 'column', gap: pxToRem(12) },
  name: { overflowWrap: 'anywhere' },
  price: { fontWeight: 700, color: 'primary.main' },
  muted: { color: 'text.secondary' },
  chip: { alignSelf: 'flex-start', fontWeight: 600 },
  description: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
  back: { alignSelf: 'flex-start' },
  variantsBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(10),
    paddingBlock: pxToRem(8),
  },
  variantList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: pxToRem(8),
  },
  variantBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: pxToRem(2),
    padding: `${pxToRem(8)} ${pxToRem(14)}`,
    borderRadius: pxToRem(8),
    border: '1px solid',
    borderColor: 'divider',
    backgroundColor: 'transparent',
    color: 'text.primary',
    cursor: 'pointer',
    transition: 'border-color 0.2s ease, background-color 0.2s ease',
    '&:hover': {
      borderColor: 'primary.main',
      backgroundColor: 'rgba(255, 255, 255, 0.04)',
    },
  },
  variantBtnActive: {
    borderColor: 'primary.main',
    borderWidth: 2,
    backgroundColor: 'rgba(25, 118, 210, 0.14)',
  },
  variantBtnOutOfStock: {
    opacity: 0.5,
  },
  variantMeta: {
    fontSize: pxToRem(12),
    color: 'text.secondary',
  },
  variantError: {
    color: 'error.main',
  },
  quantityRow: {
    display: 'flex',
    alignItems: 'center',
    gap: pxToRem(12),
    paddingTop: pxToRem(4),
  },
  stepper: {
    display: 'inline-flex',
    alignItems: 'center',
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: pxToRem(8),
    overflow: 'hidden',
  },
  stepBtn: {
    width: pxToRem(36),
    height: pxToRem(36),
    border: 'none',
    backgroundColor: 'transparent',
    color: 'text.primary',
    fontSize: pxToRem(18),
    cursor: 'pointer',
    '&:disabled': {
      opacity: 0.35,
      cursor: 'not-allowed',
    },
  },
  stepValue: {
    minWidth: pxToRem(40),
    textAlign: 'center',
    fontWeight: 600,
  },
  purchaseActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: pxToRem(12),
    paddingTop: pxToRem(8),
  },
  purchaseBtnDisabled: {
    opacity: 0.45,
    cursor: 'not-allowed',
  },
} as const satisfies Record<string, SxProps<Theme>>
