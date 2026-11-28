/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { SxProps, Theme } from '@mui/material'
export interface IPageLayoutProps {
  isLoading?: boolean
  headerChildren?: React.ReactNode
  title?: string | React.ReactNode
  subTitle?: string
  isFull?: boolean
  sxHeader?: SxProps<Theme> | undefined
  children: React.ReactNode
  sxLayout?: SxProps<Theme> | undefined
  sxContent?: SxProps<Theme> | undefined
}
