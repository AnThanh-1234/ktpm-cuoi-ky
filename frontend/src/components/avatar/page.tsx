/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

'use client'

import { Avatar as AvatarMUI, Stack, useTheme } from '@mui/material'
import { useMounted } from '@/shared/hooks/use-mounted'
import { IAvatarProps, styles } from '.'
import { mergeSx } from '@/shared/shared.styles'
import AvatarDefaultIcon from '@/components/icons/avatar-default-icon'
import { useEffect, useState } from 'react'

export default function Avatar(props: IAvatarProps) {
  const mounted = useMounted()
  const theme = useTheme()
  const mergedSx = mergeSx(styles.avatar, props.sx)

  // Track image load failures so a broken src falls back to the default icon.
  const [hasError, setHasError] = useState(false)

  // Reset the error flag whenever the source changes to retry the new image.
  useEffect(() => {
    setHasError(false)
  }, [props.src])

  if (mounted && props.src && !hasError) {
    return (
      <AvatarMUI
        onClick={props.onClick}
        className={props.className}
        slotProps={{ img: { onError: () => setHasError(true) } }}
        src={props.src}
        sx={mergedSx}
      />
    )
  }

  // Extract width and height from merged sx for AvatarIcon
  // Handle both object and function-based sx
  const sxArray = Array.isArray(mergedSx) ? mergedSx : [mergedSx]
  const combinedSx = sxArray.reduce((acc, curr) => {
    const resolved = typeof curr === 'function' ? curr(theme) : curr
    return { ...acc, ...resolved }
  }, {} as any)

  return (
    <Stack>
      <AvatarDefaultIcon
        style={{
          width: combinedSx.width,
          height: combinedSx.height,
        }}
      />
    </Stack>
  )
}
