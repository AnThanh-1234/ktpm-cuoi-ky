/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { routes, useRouter } from '@/app/routes'
import { pushScreen } from '@/shared/utils.router'
import { useAppSelector } from '@/stores/hooks'
import { ProfileSectionKey } from './_interface'
import { PROFILE_SECTION_REGISTRY } from './_sections'

function parseSectionKey(raw: string | null): ProfileSectionKey {
  const matched = PROFILE_SECTION_REGISTRY.find((s) => s.key === raw)
  return matched ? matched.key : 'account'
}

export function useProfile() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const userInfo = useAppSelector((s) => s.shared.userInfo)

  const [activeKey, setActiveKey] = useState<ProfileSectionKey>(() =>
    parseSectionKey(searchParams.get('tab')),
  )

  const activeSection = useMemo(
    () =>
      PROFILE_SECTION_REGISTRY.find((s) => s.key === activeKey) ??
      PROFILE_SECTION_REGISTRY[0],
    [activeKey],
  )

  const selectSection = useCallback(
    (key: ProfileSectionKey) => {
      setActiveKey(key)
      const target =
        key === 'account'
          ? routes.profile.path
          : `${routes.profile.path}?tab=${key}`
      router.replace(target)
    },
    [router],
  )

  const navigate = useCallback((path: string) => {
    pushScreen(path)
  }, [])

  return {
    userInfo,
    sections: PROFILE_SECTION_REGISTRY,
    activeKey,
    activeSection,
    selectSection,
    navigate,
  }
}
