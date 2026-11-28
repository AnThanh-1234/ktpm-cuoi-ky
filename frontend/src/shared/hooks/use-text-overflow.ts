/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
'use client'
import { RefObject, useLayoutEffect, useState } from 'react'

/**
 * Check whether an element's content is currently truncated.
 * Width is compared without tolerance: scroll/client widths are rounded to
 * integers, so text overflowing by a sub-pixel still reports a 1px difference
 * and must count as truncated. Height keeps a tolerance because fractional
 * line heights round up on their own.
 * @param el Element to measure
 * @param tolerance Pixel tolerance applied to the height check (default: 1)
 * @returns True when the content overflows in width or height
 */
export const isElementOverflowing = (
  el: HTMLElement | null,
  tolerance = 1,
): boolean => {
  if (!el) return false

  return (
    el.scrollWidth > el.clientWidth ||
    el.scrollHeight - el.clientHeight > tolerance
  )
}

/**
 * Detect whether an element's content is truncated (ellipsis shown).
 * @param ref Ref of the element to measure
 * @param tolerance Pixel tolerance to ignore sub-pixel rounding (default: 1)
 * @returns True when the content overflows in width or height
 */
export const useTextOverflow = <T extends HTMLElement>(
  ref: RefObject<T | null>,
  tolerance = 1,
): boolean => {
  const [isOverflow, setIsOverflow] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return

    let disposed = false

    const checkOverflow = () => {
      if (disposed) return
      setIsOverflow(isElementOverflowing(el, tolerance))
    }

    checkOverflow()

    const resizeObserver = new ResizeObserver(checkOverflow)
    resizeObserver.observe(el)

    // Text width can change without resizing the box: web fonts loading late,
    // or the same DOM node being reused with different text (list re-renders).
    const mutationObserver = new MutationObserver(checkOverflow)
    mutationObserver.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    document.fonts?.ready.then(checkOverflow).catch(() => undefined)

    return () => {
      disposed = true
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [ref, tolerance])

  return isOverflow
}
