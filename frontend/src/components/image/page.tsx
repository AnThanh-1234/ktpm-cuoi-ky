/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { Box } from '@mui/material'
import { styles } from './index'
import { IImageProps } from './_interface'
import { useEffect, useState } from 'react'

import LogoIcon from '@/components/icons/logo'
import { mergeSx } from '@/shared/shared.styles'

export default function SSRImage(props: IImageProps) {
  const [isError, setIsError] = useState(false)
  useEffect(() => {
    setIsError(false)
  }, [props.src])

  if (!props.src || isError) {
    if (props.renderImageDefault) {
      return <>{props.renderImageDefault}</>
    }
    return (
      <Box
        sx={mergeSx(styles.placeholderBox, props.sx)}
        onClick={props.onClick}
      >
        <Box sx={styles.logoWrapper}>
          <LogoIcon />
        </Box>
      </Box>
    )
  }

  return (
    <Box
      component="img"
      src={props.src}
      alt={props.alt ?? 'img'}
      onError={() => setIsError(true)}
      onClick={props.onClick}
      sx={mergeSx(styles.img, props.sx)}
    />
  )
}
