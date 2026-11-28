/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { Stack } from '@mui/material'
import { useState } from 'react'
import { getTextLinkSx, styles, ITextLinkProps } from '.'
import { mergeSx } from '@/shared/shared.styles'
import EllipsisTooltip from '../ellipsis-tooltip'

export default function TextLink({
  type = 'primary',
  ...props
}: ITextLinkProps) {
  const { label, sx, onClick, disable, variant } = props

  const handleClick = (e: React.MouseEvent) => {
    if (!disable) {
      onClick?.(e)
    }
  }

  // Type text action
  return (
    <Stack sx={props.boxSx} onClick={handleClick}>
      <EllipsisTooltip
        sx={mergeSx(
          {
            ...styles.commonStyles,
            ...getTextLinkSx(type),
            ...(disable && styles.disabled),
          },
          sx,
        )}
        variant={variant ?? 't2'}
        title={label}
      />
    </Stack>
  )
}
