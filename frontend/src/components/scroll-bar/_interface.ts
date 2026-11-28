/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { ReactNode } from 'react'
import { SxProps, Theme } from '@mui/material/styles'

export interface ScrollViewProps {
  children: ReactNode
  fadeColor?: string
  leftFadeColor?: string
  rightFadeColor?: string
  fadeGradient?: (direction: 'left' | 'right') => string
  fadeWidth?: number
  gap?: number
  scrollAmount?: number
  containerSx?: SxProps<Theme>
  contentSx?: SxProps<Theme>
  showScrollbar?: boolean
  showFade?: boolean
}

export interface ScrollBarProps {
  children: React.ReactNode
  direction?: 'vertical' | 'horizontal'
  trackSx?: SxProps<Theme>
  thumbSx?: SxProps<Theme>
  onScroll?: (e: React.UIEvent<HTMLDivElement>) => void
  hostSx?: SxProps<Theme>
}
