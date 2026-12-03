/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useLocale } from 'next-intl'
import { routes, usePathname, useRouter } from '@/app/routes'
import { Lang } from '@/i18n/lang'
import apiClient, { apiAuthClient } from '@/shared/api-client'
import { PathApi, PathAuthApi, USER_LANG } from '@/shared/constants'
import { useCategories } from '@/shared/hooks/use-categories'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { useMounted } from '@/shared/hooks/use-mounted'
import { IBaseResponse } from '@/shared/interfaces/api.interface'
import { ICart } from '@/shared/interfaces/cart.interface'
import { IOptionValue, IUserInfo } from '@/shared/interfaces/share.interface'
import { storeUserInfo } from '@/shared/local-store/user.store'
import { Role } from '@/shared/shared.enum'
import {
  hideLoading,
  setLogged,
  setUserInfo,
  showLoading,
} from '@/shared/shared.slice'
import { setCookie } from '@/shared/utils'
import { pushScreen, requestLeaveConfirm } from '@/shared/utils.router'
import { useAppDispatch, useAppSelector } from '@/stores/hooks'
import { shouldShowStorefrontSearch } from './_nav-registry'

/**
 * Routes whose pages render without the header (full-screen flows).
 */
const HIDDEN_HEADER_ROUTES: string[] = []

const ALL_CATEGORIES_OPTION: IOptionValue = {
  value: '',
  label: Lang.catalog.category_all,
}

export const CART_UPDATED_EVENT = 'ecommerce:cart-updated'

export function notifyCartUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT))
  }
}

export function useIsHeaderHidden(): boolean {
  const pathname = usePathname() ?? ''
  return HIDDEN_HEADER_ROUTES.some(
    (route) => pathname === route || pathname.endsWith(route),
  )
}

/**
 * Facade hook for the global Header:
 * coordinates auth state, locale switching, storefront search/category URL sync,
 * and customer cart badge state.
 */
export function useHeader() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const pathname = usePathname() ?? '/'
  const searchParams = useSearchParams()
  const locale = useLocale()
  // Auth buttons depend on client-only state; render them after mount.
  const mounted = useMounted()
  const userInfo = useAppSelector((s) => s.shared.userInfo)
  const isLogged = useAppSelector((s) => s.shared.isLogged)

  const isAuthenticated = isLogged && !!userInfo
  const isAdmin = isAuthenticated && userInfo?.role === Role.ADMIN
  const isCustomer = isAuthenticated && userInfo?.role === Role.CUSTOMER
  const isSeller = isAuthenticated && userInfo?.role === Role.SELLER

  const showSearchBar = shouldShowStorefrontSearch(pathname)
  const isHomePage = pathname === routes.home.path

  // ---- Categories + Storefront Search ----
  const urlKeyword = isHomePage ? (searchParams.get('keyword') ?? '') : ''
  const urlCategoryId = isHomePage ? (searchParams.get('categoryId') ?? '') : ''
  const urlSellerId = isHomePage ? (searchParams.get('sellerId') ?? '') : ''

  const categories = useCategories(true, urlSellerId || undefined)
  const categoryOptions = useMemo(
    () => [ALL_CATEGORIES_OPTION, ...categories.options],
    [categories.options],
  )

  const [keywordInput, setKeywordInput] = useState(urlKeyword)
  const [selectedCategory, setSelectedCategory] = useState(urlCategoryId)
  const debouncedKeyword = useDebouncedValue(keywordInput.trim(), 350)

  // Keep Header search controls in sync with URL on home page (reload, back/forward, tab clicks).
  useEffect(() => {
    setKeywordInput(urlKeyword)
  }, [urlKeyword])

  useEffect(() => {
    setSelectedCategory(urlCategoryId)
  }, [urlCategoryId])

  const buildCatalogTarget = useCallback(
    (nextKeyword: string, nextCategoryId: string) => {
      const params = new URLSearchParams()
      const trimmed = nextKeyword.trim()
      if (trimmed) params.set('keyword', trimmed)
      if (nextCategoryId) params.set('categoryId', nextCategoryId)
      if (isHomePage && urlSellerId) params.set('sellerId', urlSellerId)
      const qs = params.toString()
      return qs ? `${routes.home.path}?${qs}` : routes.home.path
    },
    [isHomePage, urlSellerId],
  )

  // Live debounced keyword filtering while already on home page.
  useEffect(() => {
    if (!isHomePage) return
    if (debouncedKeyword === urlKeyword.trim()) return
    const target = buildCatalogTarget(debouncedKeyword, selectedCategory)
    router.replace(target)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword, isHomePage])

  const submitSearch = useCallback(() => {
    const target = buildCatalogTarget(keywordInput, selectedCategory)
    if (isHomePage) {
      router.replace(target)
    } else {
      router.push(target)
    }
  }, [buildCatalogTarget, isHomePage, keywordInput, router, selectedCategory])

  const handleCategoryChange = useCallback(
    (nextCategoryId: string) => {
      setSelectedCategory(nextCategoryId)
      const target = buildCatalogTarget(keywordInput, nextCategoryId)
      if (isHomePage) {
        router.replace(target)
      } else {
        router.push(target)
      }
    },
    [buildCatalogTarget, isHomePage, keywordInput, router],
  )

  // ---- Customer Cart Badge ----
  const [cartCount, setCartCount] = useState(0)

  const refreshCartCount = useCallback(async () => {
    if (!isCustomer) {
      setCartCount(0)
      return
    }
    try {
      const res = await apiClient.get<ICart, IBaseResponse<ICart>>(
        PathApi.cart,
        {
          skipHandleNotFound: true,
          skipHandleForbidden: true,
          skipCancel: true,
        },
      )
      setCartCount(res?.data?.totalQuantity ?? 0)
    } catch {
      // Non-critical badge fetch; keep last known count.
    }
  }, [isCustomer])

  useEffect(() => {
    if (!mounted) return
    refreshCartCount()
  }, [mounted, isCustomer, pathname, refreshCartCount])

  useEffect(() => {
    if (!isCustomer) return
    const onUpdated = () => {
      refreshCartCount()
    }
    window.addEventListener(CART_UPDATED_EVENT, onUpdated)
    return () => window.removeEventListener(CART_UPDATED_EVENT, onUpdated)
  }, [isCustomer, refreshCartCount])

  // ---- Locale & Auth ----
  /** Switch the UI language, keeping the current page. */
  const changeLocale = async (next: string) => {
    if (next === locale) return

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
        return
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
        setCartCount(0)
        pushScreen(routes.home.path)
      } finally {
        dispatch(hideLoading())
      }
    })
  }

  const navigate = useCallback((path: string) => {
    pushScreen(path)
  }, [])

  return {
    locale,
    userInfo,
    mounted,
    isLogged: isAuthenticated,
    isAdmin,
    isCustomer,
    isSeller,
    showSearchBar,
    keyword: keywordInput,
    setKeyword: setKeywordInput,
    selectedCategory,
    categoryOptions,
    handleCategoryChange,
    submitSearch,
    cartCount,
    changeLocale,
    submitLogout,
    navigate,
  }
}
