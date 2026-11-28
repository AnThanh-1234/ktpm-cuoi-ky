/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { hideDialog } from '@/shared/shared.slice'
import { Box } from '@mui/material'
import { commonStyles } from '@/shared/shared.styles'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Dialog } from '@/components/dialog'
import { Loading } from '@/components/loading'
import { IDialog } from '@/shared/interfaces/share.interface'
import { useSessionInit } from '@/shared/hooks/use-session-init'
import Toast from '@/components/toast/page'
import Snackbar from '@/components/snackbar/page'

export default function Main({ children }: { children: React.ReactNode }) {
  useSessionInit()

  return (
    <>
      <Overlays />
      <Header /> {/* The Header component appears on every page */}
      <Box component="main" sx={commonStyles.main}>
        {children}
      </Box>
      <Footer /> {/* The Footer component appears on every page */}
    </>
  )
}

/**
 * Overlay components that depend on Redux shared state.
 * Isolated to prevent re-renders of the main layout when
 * isLoading, dialog, or snackbar state changes.
 */
function Overlays() {
  const dispatch = useAppDispatch()
  const dialog: IDialog | null = useAppSelector((state) => state.shared.dialog)

  return (
    <>
      <Dialog dialog={dialog} onClose={() => dispatch(hideDialog())} />
      <Toast />
      <Snackbar />
      <Loading />
    </>
  )
}
