/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box, Typography } from '@mui/material'
import { IPageLayoutProps, styles } from '.'
import { mergeSx } from '@/shared/shared.styles'
import { useIsHeaderHidden } from '@/components/header'

export default function PageLayout({
  isLoading = false,
  ...props
}: IPageLayoutProps) {
  const {
    children,
    headerChildren,
    sxHeader,
    isFull,
    title,
    subTitle,
    sxLayout,
  } = props
  const isHeaderHidden = useIsHeaderHidden()
  return (
    <>
      <Box
        sx={[
          styles.layout,
          isHeaderHidden && styles.layoutHeaderHidden,
          ...(Array.isArray(sxLayout) ? sxLayout : [sxLayout]),
        ]}
      >
        {(headerChildren || title) && (
          <Box
            sx={[
              (theme) => styles.header(theme, !!isFull),
              ...(Array.isArray(sxHeader) ? sxHeader : [sxHeader]),
            ]}
          >
            {headerChildren}

            {title && (
              <Typography variant="h3" sx={styles.title}>
                {title.toString().toUpperCase()}
              </Typography>
            )}

            {subTitle && (
              <Typography sx={styles.subTitle} variant="t3">
                {subTitle}
              </Typography>
            )}
          </Box>
        )}

        <Box sx={mergeSx(styles.content, props.sxContent)}>{children}</Box>
      </Box>
    </>
  )
}
