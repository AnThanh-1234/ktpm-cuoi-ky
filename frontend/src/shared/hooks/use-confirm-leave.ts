/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect, useRef } from 'react'
import { registerLeaveGuard } from '@/shared/utils.router'
import { ILeaveGuard } from '@/shared/interfaces/share.interface'

export const useConfirmLeave = (enabled: boolean) => {
  useEffect(() => {
    if (!enabled) return

    // Reload / close tab
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }

    // Back browser
    const handlePopState = () => {
      const confirmLeave = window.confirm()
      if (!confirmLeave) {
        history.pushState(null, '', window.location.href)
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [enabled])
}

/**
 * Config for {@link useDirtyGuard}. Same as {@link ILeaveGuard} but the
 * registry's `isActive` callback is replaced by a reactive `active`
 * boolean — the hook wraps it back into a callback for registration.
 */
export interface IUseDirtyGuard extends Omit<ILeaveGuard, 'isActive'> {
  /** Whether leaving is currently blocked. */
  active: boolean
}

/**
 * Register a screen-scoped leave guard for the lifetime of the
 * component. While `active` is true, navigation and destructive
 * actions (language change, logout, …) prompt the common leave-confirm
 * dialog before proceeding. Auto-unregisters on unmount.
 *
 * Latest config is read live via a ref, so changing `active` / `message`
 * takes effect immediately without re-registering.
 * @param config - The guard configuration.
 */
export function useDirtyGuard(config: IUseDirtyGuard) {
  const ref = useRef(config)
  ref.current = config

  useEffect(() => {
    const guard: ILeaveGuard = {
      id: config.id,
      isActive: () => ref.current.active,
      get message() {
        return ref.current.message
      },
      onConfirm: () => ref.current.onConfirm?.(),
      get priority() {
        return ref.current.priority
      },
      get appliesWhenLoggedOut() {
        return ref.current.appliesWhenLoggedOut
      },
    }
    return registerLeaveGuard(guard)
    // Re-register only on id change; other values are read live via ref.
  }, [config.id])
}
