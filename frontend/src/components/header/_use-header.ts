/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { apiAuthClient } from '@/shared/api-client'
import { PathAuthApi } from '@/shared/constants'
import { hideLoading, setLogged, showLoading } from '@/shared/shared.slice'
import { pushScreen, requestLeaveConfirm } from '@/shared/utils.router'
import { routes, usePathname, useRouter } from '@/app/routes'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { useLocale } from 'next-intl'
import { useMounted } from '@/shared/hooks/use-mounted'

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
  const changeLocale = (next: string) => {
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
    changeLocale,
    submitLogout,
  }
}
