/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */

import { useRef, useState, useEffect, useCallback } from 'react'

export const useHorizontalScroll = (children: React.ReactNode) => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [showLeftArrow, setShowLeftArrow] = useState(false)
  const [showRightArrow, setShowRightArrow] = useState(false)

  const handleScroll = useCallback(() => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
      setShowLeftArrow(scrollLeft > 0)
      setShowRightArrow(Math.ceil(scrollLeft + clientWidth) < scrollWidth - 1)
    }
  }, [])

  useEffect(() => {
    handleScroll()

    window.addEventListener('resize', handleScroll)

    const resizeObserver = new ResizeObserver(() => handleScroll())
    if (scrollRef.current) {
      resizeObserver.observe(scrollRef.current)
    }

    return () => {
      window.removeEventListener('resize', handleScroll)
      resizeObserver.disconnect()
    }
  }, [children, handleScroll])

  const scrollByAmount = (amount: number) => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
      const maxScrollLeft = scrollWidth - clientWidth
      let targetScroll = scrollLeft + amount
      if (targetScroll > maxScrollLeft) {
        targetScroll = maxScrollLeft
      } else if (targetScroll < 0) {
        targetScroll = 0
      }
      scrollRef.current.scrollTo({ left: targetScroll, behavior: 'smooth' })
    }
  }

  return {
    scrollRef,
    showLeftArrow,
    showRightArrow,
    scrollByAmount,
    handleScroll,
  }
}
