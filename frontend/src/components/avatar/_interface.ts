/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { SxProps, Theme } from '@mui/material'
import { MouseEventHandler } from 'react'

export interface IAvatarProps {
  className?: string
  src?: string | null
  alt?: string
  sx?: SxProps<Theme>
  onClick?: MouseEventHandler<HTMLElement>
}
