/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
import { SxProps, Theme } from '@mui/material'

export interface IImageProps {
  src?: string | null
  alt?: string
  sx?: SxProps<Theme>
  showPlaceholderText?: boolean
  onClick?: () => void
  renderImageDefault?: React.ReactNode
}
