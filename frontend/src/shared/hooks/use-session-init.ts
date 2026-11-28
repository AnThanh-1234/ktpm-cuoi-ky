/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect } from 'react'
import { usePathname } from '@/app/routes'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { setLogged, setUserInfo } from '@/shared/shared.slice'
import apiClient from '@/shared/api-client'
import { APP_IS_LOGGED, PathApi, USER_LANG } from '@/shared/constants'
import { getCookie, setCookie } from '@/shared/utils'
import { getUserInfo, storeUserInfo } from '@/shared/local-store/user.store'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IUserInfo } from '@/shared/interfaces/share.interface'

/**
 * App-level session bootstrap (used once by the `Main` layout):
 * - syncs the logged flag from the APP_IS_LOGGED cookie and re-hydrates
 *   `userInfo` from localStorage AFTER mount. The store starts empty on both
 *   server and client so the first render matches (no hydration mismatch);
 * - fetches the profile to refresh `userInfo` (incl. language) and keeps
 *   USER_LANG / NEXT_LOCALE in sync.
 */
export function useSessionInit(): void {
  const pathname = usePathname()
  const dispatch = useAppDispatch()
  const { isLogged, userInfo } = useAppSelector((state) => state.shared)

  useEffect(() => {
    const logged = !!getCookie(APP_IS_LOGGED)
    dispatch(setLogged(logged))

    // Re-hydrate on every path change so the store reflects the persisted profile.
    if (logged) {
      const stored = getUserInfo()
      if (stored) dispatch(setUserInfo(stored))
    }
  }, [pathname, dispatch])

  useEffect(() => {
    // Gate on the Redux flags: right after login the APP_IS_LOGGED cookie may
    // not be mirrored by the proxy yet, but the auth cookies are in place.
    if (!isLogged || !userInfo?.id) return

    const fetchProfile = async () => {
      try {
        const res = await apiClient.get<IUserInfo, IBaseResponse<IUserInfo>>(
          PathApi.profile,
          { skipCancel: true },
        )
        const user = res?.data
        if (!user) return
        storeUserInfo(user)
        dispatch(setUserInfo(user))
        if (user.language) {
          // Keep USER_LANG (proxy) and NEXT_LOCALE (next-intl) in sync:
          // out-of-sync values cause a redirect loop between locales.
          setCookie(USER_LANG, user.language, { maxAgeSeconds: 31536000 })
          setCookie('NEXT_LOCALE', user.language, { maxAgeSeconds: 31536000 })
        }
      } catch {
        // Errors are handled globally by api-client (401 -> refresh / login).
      }
    }
    fetchProfile()
  }, [isLogged, userInfo?.id, dispatch])
}
