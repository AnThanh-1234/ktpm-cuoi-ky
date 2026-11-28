/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect, useState } from 'react'

/**
 * Hook to track and return the current fullscreen element.
 * Useful for MUI portals (Dialog, Backdrop, Snackbar) to remain visible
 * when an element (like a VideoPlayer) is in fullscreen mode.
 */
export const useFullscreenContainer = () => {
  const [container, setContainer] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (typeof document === 'undefined') return

    const handleFullscreenChange = () => {
      setContainer((document.fullscreenElement as HTMLElement) || null)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    // Initial check
    handleFullscreenChange()

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  return container
}
