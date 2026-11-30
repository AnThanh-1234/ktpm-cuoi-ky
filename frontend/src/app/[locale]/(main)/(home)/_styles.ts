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
    gap: pxToRem(20),
    paddingBlock: pxToRem(24),
  },
  filters: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: pxToRem(16),
  },
  search: { width: pxToRem(360), maxWidth: '100%' },
  categorySelect: { width: pxToRem(260), maxWidth: '100%' },
  total: { alignSelf: 'center', color: 'text.secondary' },
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
    textDecoration: 'none',
    color: 'inherit',
  },
  imageBox: {
    width: '100%',
    aspectRatio: '4 / 3',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'action.hover',
    color: 'text.secondary',
    fontSize: pxToRem(40),
    overflow: 'hidden',
    '& img': { width: '100%', height: '100%', objectFit: 'cover' },
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: pxToRem(6),
    padding: pxToRem(16),
    flex: 1,
  },
  name: {
    overflowWrap: 'anywhere',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  price: { fontWeight: 700, color: 'primary.main' },
  muted: { color: 'text.secondary' },
  chip: { alignSelf: 'flex-start', fontWeight: 600 },
} as const satisfies Record<string, SxProps<Theme>>
