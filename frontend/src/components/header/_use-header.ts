/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import apiClient, { apiAuthClient } from '@/shared/api-client'
import { PathApi, PathAuthApi, USER_LANG } from '@/shared/constants'
import {
  hideLoading,
  setLogged,
  setUserInfo,
  showLoading,
} from '@/shared/shared.slice'
import { setCookie } from '@/shared/utils'
import { storeUserInfo } from '@/shared/local-store/user.store'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { IUserInfo } from '@/shared/interfaces/share.interface'
import { pushScreen, requestLeaveConfirm } from '@/shared/utils.router'
import { routes, usePathname, useRouter } from '@/app/routes'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { useLocale } from 'next-intl'
import { useMounted } from '@/shared/hooks/use-mounted'
import { Role } from '@/shared/shared.enum'

/**
 * Routes whose pages render without the header (full-screen flows).
 */
const HIDDEN_HEADER_ROUTES: string[] = []

export function useIsHeaderHidden(): boolean {
  const pathname = usePathname() ?? ''
  return HIDDEN_HEADER_ROUTES.some(
    (route) => pathname === route || pathname.endsWith(route),
  )
}

export function useHeader() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  // Auth buttons depend on client-only state; render them after mount.
  const mounted = useMounted()
  const userInfo = useAppSelector((s) => s.shared.userInfo)
  const isLogged = useAppSelector((s) => s.shared.isLogged)

  /** Switch the UI language, keeping the current page. */
  const changeLocale = async (next: string) => {
    if (next === locale) return

    // Logged in: the language is part of the profile and the proxy redirects to
    // it (USER_LANG), so save it first and keep the cookies in sync.
    if (isLogged && userInfo) {
      dispatch(showLoading())
      try {
        const res = await apiClient.put<IUserInfo, IBaseResponse<IUserInfo>>(
          PathApi.language,
          { language: next },
        )
        if (!res?.data) return
        storeUserInfo(res.data)
        dispatch(setUserInfo(res.data))
        setCookie(USER_LANG, next, { maxAgeSeconds: 31536000 })
        setCookie('NEXT_LOCALE', next, { maxAgeSeconds: 31536000 })
      } catch {
        return // api-client already showed the error
      } finally {
        dispatch(hideLoading())
      }
    }
    router.replace(pathname, { locale: next })
  }

  const submitLogout = () => {
    requestLeaveConfirm(async () => {
      dispatch(showLoading())
      try {
        await apiAuthClient.post(PathAuthApi.logout)
        dispatch(setLogged(false))
        pushScreen(routes.home.path)
      } finally {
        dispatch(hideLoading())
      }
    })
  }

  return {
    locale,
    userInfo,
    mounted,
    isLogged: isLogged && !!userInfo,
    isAdmin: isLogged && userInfo?.role === Role.ADMIN,
    isCustomer: isLogged && userInfo?.role === Role.CUSTOMER,
    isSeller: isLogged && userInfo?.role === Role.SELLER,
    changeLocale,
    submitLogout,
  }
}
