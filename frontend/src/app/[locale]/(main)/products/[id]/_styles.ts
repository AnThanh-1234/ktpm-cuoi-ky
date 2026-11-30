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
} as const satisfies Record<string, SxProps<Theme>>
