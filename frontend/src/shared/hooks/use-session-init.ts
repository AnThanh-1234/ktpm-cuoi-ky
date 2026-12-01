/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from '@/app/routes'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { setLogged, setUserInfo } from '@/shared/shared.slice'
import apiClient from '@/shared/api-client'
import { APP_IS_LOGGED, PathApi, USER_LANG } from '@/shared/constants'
import { checkIsLogged, getCookie, setCookie } from '@/shared/utils'
import { getUserInfo, storeUserInfo } from '@/shared/local-store/user.store'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IUserInfo } from '@/shared/interfaces/share.interface'

/**
 * App-level session bootstrap (used once by the `Main` layout):
 * - syncs the logged flag from the APP_IS_LOGGED cookie and re-hydrates
 *   `userInfo` from localStorage AFTER mount. The store starts empty on both
 *   server and client so the first render matches (no hydration mismatch);
 * - fetches the profile to refresh `userInfo` (incl. role, language), also when
 *   localStorage is empty, and keeps USER_LANG / NEXT_LOCALE in sync.
 */
export function useSessionInit(): void {
  const pathname = usePathname()
  const dispatch = useAppDispatch()
  const { isLogged, userInfo } = useAppSelector((state) => state.shared)
  // User id the profile was last fetched for ('' = none yet): avoids a refetch
  // loop when the fetched profile updates `userInfo`.
  const fetchedFor = useRef<string | null>(null)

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
    // Right after login the APP_IS_LOGGED cookie is set by `setDataLogged`;
    // guests have neither the cookie nor the flag, so they never hit the API.
    if (!isLogged || !checkIsLogged()) {
      fetchedFor.current = null
      return
    }
    const key = userInfo?.id ?? ''
    if (fetchedFor.current === key) return
    fetchedFor.current = key
    // Đã có userInfo (từ localStorage hoặc từ phản hồi đăng nhập) thì không gọi thêm /user/profile:
    // bớt 1 request ở mỗi lần đăng nhập / tải trang. Chỉ gọi khi có cookie đăng nhập mà chưa có hồ sơ.
    if (userInfo) return

    const fetchProfile = async () => {
      try {
        const res = await apiClient.get<IUserInfo, IBaseResponse<IUserInfo>>(
          PathApi.profile,
          { skipCancel: true },
        )
        const user = res?.data
        if (!user) return
        fetchedFor.current = user.id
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
