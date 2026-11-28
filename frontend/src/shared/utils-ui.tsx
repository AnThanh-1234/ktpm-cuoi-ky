/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import React from 'react'
import { Box } from '@mui/material'

export const renderHighlightText = (
  fullText?: string,
  highlights?: { pattern: string; component?: React.ReactNode }[],
  inlineBoxSx?: any,
) => {
  if (!fullText || !highlights || highlights.length === 0) return fullText

  const patterns = highlights.map((h) =>
    h.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  )
  const regex = new RegExp(`(${patterns.join('|')})`, 'g')
  const parts = fullText.split(regex)

  return parts.map((part, index) => {
    const config = highlights.find((h) => h.pattern === part)

    if (config) {
      return (
        <Box key={index} component="span" sx={inlineBoxSx}>
          {config.component ? config.component : part}
        </Box>
      )
    }
    return <React.Fragment key={index}>{part}</React.Fragment>
  })
}
