/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
import { pxToRem } from '@/shared/utils'
import { zIndex } from '@/theme/z-index'
import type { SxProps, Theme } from '@mui/material/styles'

export const styles = {
  container: (_: Theme) => ({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    maxWidth: '100%',
    justifyContent: 'end',
    '&:hover > * > .scroll-nav-btn': {
      opacity: 1,
      pointerEvents: 'auto',
    },
  }),
  navArea: (_: Theme) => ({
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: pxToRem(50),
    display: 'flex',
    alignItems: 'center',
    zIndex: 102,
    cursor: 'pointer',
  }),
  navAreaLeft: (_: Theme) => ({
    left: 0,
    justifyContent: 'flex-start',
  }),
  navAreaRight: (_: Theme) => ({
    right: 0,
    justifyContent: 'flex-end',
  }),

  fadeBg: (_: Theme, fadeColor: string, direction: 'right' | 'left') => ({
    position: 'absolute',
    inset: 0,
    zIndex: -1,
    pointerEvents: 'none',
    background: `linear-gradient(${direction === 'right' ? 'to left' : 'to right'}, ${fadeColor} 0%, ${fadeColor} 40%, transparent 100%)`,
  }),
  navButton: (_: Theme) => ({
    opacity: 0,
    pointerEvents: 'none',
    transition: 'all 0.2s ease-in-out',
  }),

  scrollContainer: (_: Theme) => ({
    display: 'flex',
    flexWrap: 'nowrap',
    overflowX: 'auto',
    overflowY: 'clip',
    touchAction: 'pan-x',
    alignItems: 'center',
    scrollBehavior: 'smooth',
    width: '100%',
    scrollbarWidth: 'none',
    '&::-webkit-scrollbar': {
      display: 'none',
    },
  }),
  wrapper: {
    width: '100%',
  },
  fadeWidthLeft: (width: number) => ({
    width: pxToRem(width),
    inset: 'auto',
    top: 0,
    bottom: 0,
    left: 0,
  }),
  fadeWidthRight: (width: number) => ({
    width: pxToRem(width),
    inset: 'auto',
    top: 0,
    bottom: 0,
    right: 0,
  }),
  scrollbarTrack: {
    position: 'relative',
    mt: pxToRem(8),
    height: pxToRem(4),
    borderRadius: pxToRem(10),
    backgroundColor: '#4D4D4D',
    cursor: 'pointer',
  },
  scrollbarThumb: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: pxToRem(10),
    cursor: 'pointer',
  },
} as const

export const scrollbarStyles = {
  // Vertical (default)
  container: {
    position: 'relative',
    height: '100%',
    overflow: 'hidden',
  },
  scrollHost: {
    height: '100%',
    overflowY: 'auto',
    overflowX: 'hidden',
    paddingRight: '20px',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
    '&::-webkit-scrollbar': {
      display: 'none',
    },
  },
  scrollTrack: {
    position: 'absolute',
    top: '4px',
    bottom: '4px',
    right: '4px',
    width: '10px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    transition: 'opacity 0.2s',
  },
  scrollThumb: {
    position: 'absolute',
    width: '100%',
    backgroundColor: '#00B0FF',
    borderRadius: '10px',
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: '#0091EA',
    },
  },

  // Horizontal
  containerHorizontal: {
    position: 'relative',
    width: '100%',
    overflow: 'hidden',
  },
  scrollHostHorizontal: {
    width: '100%',
    overflowX: 'auto',
    overflowY: 'hidden',
    paddingBottom: '16px',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
    '&::-webkit-scrollbar': {
      display: 'none',
    },
  },
  scrollTrackHorizontal: {
    position: 'absolute',
    left: '4px',
    right: '4px',
    bottom: '4px',
    height: '4px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    transition: 'opacity 0.2s',
  },
  scrollThumbHorizontal: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: '10px',
    cursor: 'pointer',
  },
} as const satisfies Record<string, SxProps<Theme>>
