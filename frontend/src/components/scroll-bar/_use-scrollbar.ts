/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
import React, {
  RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

interface UseScrollbarOptions {
  direction?: 'vertical' | 'horizontal'
  enabled?: boolean
  externalScrollRef?: RefObject<HTMLDivElement | null>
}

/**
 * Unified hook for custom scrollbar - supports vertical/horizontal, internal/external scroll ref
 */
export const useScrollbar = (
  children: React.ReactNode,
  options: UseScrollbarOptions = {},
) => {
  const {
    direction = 'horizontal',
    enabled = true,
    externalScrollRef,
  } = options

  const internalScrollRef = useRef<HTMLDivElement>(null)
  const scrollRef = externalScrollRef || internalScrollRef
  const trackRef = useRef<HTMLDivElement>(null)
  const [thumbSize, setThumbSize] = useState(0)
  const [thumbPos, setThumbPos] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const isDragging = useRef(false)
  const dragStartPos = useRef(0)
  const dragStartScroll = useRef(0)

  const isHorizontal = direction === 'horizontal'

  /**
   * Length of the track element the thumb actually travels along. The track
   * can be inset from the host (see `scrollTrack`), so measuring the host
   * instead would size and place the thumb against the wrong length.
   * @returns Track length in px, falling back to the host before it renders.
   */
  const getTrackSize = useCallback(() => {
    const track = trackRef.current
    if (track) {
      return isHorizontal ? track.clientWidth : track.clientHeight
    }
    const host = scrollRef.current
    if (!host) return 0
    return isHorizontal ? host.clientWidth : host.clientHeight
  }, [isHorizontal, scrollRef])

  /** Calculate thumb size based on scroll content */
  const updateScrollbar = useCallback(() => {
    const host = scrollRef.current
    if (!host || !enabled) return

    const clientSize = isHorizontal ? host.clientWidth : host.clientHeight
    const scrollSize = isHorizontal ? host.scrollWidth : host.scrollHeight

    if (scrollSize <= clientSize) {
      setIsVisible(false)
      return
    }

    setIsVisible(true)
    const trackSize = getTrackSize() || clientSize
    const newThumbSize = Math.max((clientSize / scrollSize) * trackSize, 30)
    setThumbSize(newThumbSize)

    const scrollOffset = isHorizontal ? host.scrollLeft : host.scrollTop
    const maxScroll = scrollSize - clientSize
    const maxThumbPos = trackSize - newThumbSize
    setThumbPos(maxScroll > 0 ? (scrollOffset / maxScroll) * maxThumbPos : 0)
  }, [enabled, isHorizontal, scrollRef, getTrackSize])

  useEffect(() => {
    updateScrollbar()
    const host = scrollRef.current
    if (!host || !enabled) return

    const observer = new ResizeObserver(() => updateScrollbar())
    observer.observe(host)
    if (host.firstElementChild) observer.observe(host.firstElementChild)
    // The track only renders once visible: re-measure against it when it does
    if (trackRef.current) observer.observe(trackRef.current)
    return () => observer.disconnect()
  }, [updateScrollbar, enabled, scrollRef, children, isVisible])

  /** Update thumb position on scroll */
  const handleScroll = useCallback(() => {
    const host = scrollRef.current
    if (!host || !enabled) return

    const scrollOffset = isHorizontal ? host.scrollLeft : host.scrollTop
    const clientSize = isHorizontal ? host.clientWidth : host.clientHeight
    const scrollSize = isHorizontal ? host.scrollWidth : host.scrollHeight

    const trackSize = getTrackSize() || clientSize
    const maxScroll = scrollSize - clientSize
    const maxThumbPos = trackSize - thumbSize
    setThumbPos(maxScroll > 0 ? (scrollOffset / maxScroll) * maxThumbPos : 0)
  }, [enabled, isHorizontal, scrollRef, thumbSize, getTrackSize])

  /** Handle thumb drag start */
  const handleThumbMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      isDragging.current = true
      dragStartPos.current = isHorizontal ? e.clientX : e.clientY
      const host = scrollRef.current
      if (host) {
        dragStartScroll.current = isHorizontal
          ? host.scrollLeft
          : host.scrollTop
      }
    },
    [isHorizontal, scrollRef],
  )

  /** Handle track click to jump scroll position */
  const handleTrackClick = useCallback(
    (e: React.MouseEvent) => {
      const host = scrollRef.current
      const track = trackRef.current
      if (!host || !track) return

      const trackRect = track.getBoundingClientRect()
      const clickPos = isHorizontal
        ? e.clientX - trackRect.left
        : e.clientY - trackRect.top
      const trackSize = isHorizontal ? trackRect.width : trackRect.height
      const scrollSize = isHorizontal ? host.scrollWidth : host.scrollHeight
      const clientSize = isHorizontal ? host.clientWidth : host.clientHeight

      const ratio = clickPos / trackSize
      const targetScroll = ratio * (scrollSize - clientSize)

      if (isHorizontal) {
        host.scrollLeft = targetScroll
      } else {
        host.scrollTop = targetScroll
      }
    },
    [isHorizontal, scrollRef],
  )

  useEffect(() => {
    if (!enabled) return

    /** Handle mouse move during thumb drag */
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const host = scrollRef.current
      if (!host) return

      // Disable smooth scroll during drag for instant response
      host.style.scrollBehavior = 'auto'

      const currentPos = isHorizontal ? e.clientX : e.clientY
      const delta = currentPos - dragStartPos.current
      const clientSize = isHorizontal ? host.clientWidth : host.clientHeight
      const scrollSize = isHorizontal ? host.scrollWidth : host.scrollHeight
      const trackSize = clientSize - 8
      const scrollRatio = (scrollSize - clientSize) / (trackSize - thumbSize)
      const newScroll = dragStartScroll.current + delta * scrollRatio

      if (isHorizontal) {
        host.scrollLeft = newScroll
      } else {
        host.scrollTop = newScroll
      }
    }

    /** Stop drag on mouse up */
    const handleMouseUp = () => {
      isDragging.current = false
      // Restore smooth scroll after drag
      const host = scrollRef.current
      if (host) host.style.scrollBehavior = ''
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [enabled, isHorizontal, thumbSize, scrollRef])

  return {
    scrollRef,
    trackRef,
    thumbSize,
    thumbPos,
    isVisible,
    isHorizontal,
    updateScrollbar,
    handleScroll,
    handleThumbMouseDown,
    handleTrackClick,
  }
}
