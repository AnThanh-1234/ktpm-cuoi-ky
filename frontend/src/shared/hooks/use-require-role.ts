/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect } from 'react'
import { routes } from '@/app/routes'
import { useAppSelector } from '@/stores/hooks'
import { replaceScreen } from '@/shared/utils.router'
import { useMounted } from '@/shared/hooks/use-mounted'

/**
 * Client-side role gate for a page. This only decides what to RENDER;
 * the backend still enforces authorization on every API (403 otherwise).
 *
 * - `ready`   : the session has been restored (user info known)
 * - `allowed` : the current user's role is in `roles`
 * Logged-in users with the wrong role are sent to the 403 page.
 * (Guests never get here: the proxy redirects private routes to /login.)
 */
export function useRequireRole(roles: string[]) {
  const mounted = useMounted()
  const userInfo = useAppSelector((s) => s.shared.userInfo)
  const allowed = !!userInfo && roles.includes(userInfo.role)

  useEffect(() => {
    if (mounted && userInfo && !roles.includes(userInfo.role)) {
      replaceScreen(routes.forbidden.path, { skipConfirm: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, userInfo?.role])

  return { ready: mounted && !!userInfo, allowed }
}
