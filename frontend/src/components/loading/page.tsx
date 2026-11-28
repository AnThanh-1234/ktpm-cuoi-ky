/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useAppSelector } from '@/stores/hooks'
import { Box, Dialog, LinearProgress, Typography } from '@mui/material'
import { styles } from '.'
import LogoIcon from '@/components/icons/logo-icon'
import { useFullscreenContainer } from '@/shared/hooks/use-fullscreen-container'
import { colors } from '@/theme/colors'
import { dialogStyles } from '@/shared/shared.styles'

export default function Loading() {
  const isLoading = useAppSelector((state) => state.shared.isLoading)
  const container = useFullscreenContainer()

  return (
    <Dialog
      open={isLoading}
      container={container}
      disableEscapeKeyDown
      // Loading is a display-only overlay: disable focus trap/steal/restore
      // to avoid stealing focus and showing focus outline on reload
      disableAutoFocus
      disableEnforceFocus
      disableRestoreFocus
      transitionDuration={0}
      sx={[dialogStyles.paper, styles.dialogPaper]}
    >
      <LoadingIcon />
    </Dialog>
  )
}

export function LoadingIcon({
  label,
  hideLabel,
}: {
  label?: string
  hideLabel?: boolean
}) {
  return (
    <Box sx={styles.con} className="video-player-loading">
      <Box sx={styles.logo} className="video-player-loading-icon">
        <LogoIcon />
      </Box>
      {!hideLabel && (
        <Typography className="video-player-loading-label">
          {label || 'LOADING...'}
        </Typography>
      )}
    </Box>
  )
}

export function LoadingDot() {
  return (
    <>
      <Box component="span" sx={{ ...styles.loadingDot, animationDelay: '0s' }}>
        .
      </Box>
      <Box
        component="span"
        sx={{ ...styles.loadingDot, animationDelay: '0.2s' }}
      >
        .
      </Box>
      <Box
        component="span"
        sx={{ ...styles.loadingDot, animationDelay: '0.4s' }}
      >
        .
      </Box>
    </>
  )
}

export function LoadingProgress() {
  return (
    <LinearProgress
      sx={{
        '& .MuiLinearProgress-bar': {
          backgroundColor: colors.secondary.main,
        },
      }}
    />
  )
}
