/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useTranslations } from 'next-intl'
import { setTranslator } from '@/shared/utils'
import {
  setPushScreen,
  setReplaceScreen,
  setQueryParams,
} from '@/shared/utils.router'
import { useRouter } from '@/app/routes'
import { useSearchParams } from 'next/navigation'
import { store } from '@/stores'
import { setStore } from '@/stores/holder'

type Props = { children: React.ReactNode }

/**
 * InitResourceProvider
 *
 * This component is responsible for initializing and registering
 * global application resources that need to be accessed outside
 * of React components (e.g. utils, services, axios interceptors,
 * socket services).
 *
 * IMPORTANT:
 * - This component must be rendered ONCE at the root level
 *   (e.g. inside layout.tsx or _app.tsx).
 * - It should not contain business logic or UI.
 * - All setters below register references to framework hooks
 *   so they can be used globally without importing React hooks.
 */
export default function InitResourceProvider({ children }: Props) {
  /**
   * Register translation function globally
   * Allows using `t()` in non-React files
   */
  setTranslator(useTranslations())

  /**
   * Register router push function globally
   * Enables navigation outside React components
   * (e.g. axios interceptor redirect, socket event handler)
   */
  const router = useRouter()
  setPushScreen(router.push)
  setReplaceScreen(router.replace)

  /**
   * Register query params accessor globally
   * Useful for reading URL params in services/utilities
   */
  setQueryParams(useSearchParams())

  /**
   * Register Redux store reference globally
   * Allows dispatching actions outside React
   * (e.g. in axios interceptors, socket services)
   */
  setStore(store)

  return children
}
