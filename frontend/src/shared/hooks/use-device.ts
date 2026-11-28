/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'

import { useEffect, useState } from 'react'

/**
 * Matches mobile and tablet user agents (iOS, Android, common phones/tablets).
 */
const MOBILE_TABLET_REGEX =
  /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile|tablet/i

/**
 * Detects whether the current device is a real mobile or tablet device.
 * Uses the user agent instead of viewport width, so the result is not
 * affected by browser zoom or window resizing on desktop.
 * @returns object with isMobile flag (true for mobile/tablet devices)
 */
export const useDevice = () => {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const ua = navigator.userAgent || ''
    console.log(ua)
    // iPadOS 13+ reports as desktop Safari; detect it via touch points.
    const isIpadOS =
      navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1

    setIsMobile(MOBILE_TABLET_REGEX.test(ua) || isIpadOS)
  }, [])

  return { isMobile }
}
