/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */

import { hideSnackBar } from '@/shared/shared.slice'
import { pxToRem } from '@/shared/utils'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { colors } from '@/theme/colors'
import { Portal, Snackbar as SnackbarMUI } from '@mui/material'
import { useFullscreenContainer } from '@/shared/hooks/use-fullscreen-container'

export default function Snackbar() {
  const container = useFullscreenContainer()
  const dispatch = useAppDispatch()
  const snackMessage: string | null = useAppSelector(
    (s) => s.shared.snackMessage,
  )
  return (
    <Portal container={container}>
      <SnackbarMUI
        key={snackMessage}
        open={!!snackMessage}
        autoHideDuration={1500}
        message={snackMessage}
        onClose={() => dispatch(hideSnackBar())}
        slotProps={{
          content: {
            sx: {
              fontSize: pxToRem(13),
              color: colors.text.primary,
            },
          },
        }}
      />
    </Portal>
  )
}
