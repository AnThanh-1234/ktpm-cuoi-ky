/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
'use client'

import { Theme, Tooltip, Typography } from '@mui/material'
import { useRef, useState } from 'react'
import { isElementOverflowing } from '@/shared/hooks/use-text-overflow'
import { useFullscreenContainer } from '@/shared/hooks/use-fullscreen-container'
import { commonStyles, mergeSx } from '@/shared/shared.styles'
import { IEllipsisTooltipProps } from '.'

export default function EllipsisTooltip(props: IEllipsisTooltipProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const container = useFullscreenContainer()
  const lineClamp = props.lineClamp ?? 1

  // Measure on open instead of on mount, so a late web font load or a reused
  // DOM node with new text can never leave a stale overflow result.
  const handleOpen = () => {
    if (isElementOverflowing(ref.current)) setOpen(true)
  }

  // Use different styles based on line clamp
  const ellipsisStyle = (theme: Theme) =>
    lineClamp === 1
      ? commonStyles.ellipsis(theme)
      : commonStyles.ellipsisLineClamp(theme, lineClamp)

  // Preserve consecutive spaces by converting them to non-breaking spaces,
  // since HTML collapses whitespace by default.
  const displayTitle =
    props.title != null
      ? String(props.title).replace(/ {2,}/g, (match) =>
          '\u00A0'.repeat(match.length),
        )
      : props.title

  return (
    <Tooltip
      title={displayTitle}
      open={open}
      onOpen={handleOpen}
      onClose={() => setOpen(false)}
      arrow
      placement="top"
      slotProps={{
        popper: {
          sx: { zIndex: 10000 },
          ...(container ? { container } : {}),
        },
      }}
    >
      <Typography
        ref={ref}
        textAlign={props.textAlign}
        variant={props.variant || 'c4'}
        sx={mergeSx(ellipsisStyle, props.sx)}
        onClick={props.onClick}
      >
        {displayTitle}
      </Typography>
    </Tooltip>
  )
}
