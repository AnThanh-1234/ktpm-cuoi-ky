/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
'use client'
import React, { useCallback } from 'react'
import { Box, IconButton, Theme } from '@mui/material'
import { useHorizontalScroll } from './_use-horizontal-scroll'
import { useScrollbar } from './_use-scrollbar'
import { ScrollViewProps, ScrollBarProps } from './_interface'
import { styles, scrollbarStyles } from './_styles'
import { pxToRem } from '@/shared/utils'

import ChevronRightIcon from '@/components/icons/arrow-right-3'
import { colors } from '@/theme/colors'

/**
 * Custom scrollbar wrapper component supporting vertical and horizontal directions
 */
export default function ScrollBar({
  children,
  direction = 'vertical',
  trackSx,
  thumbSx,
  onScroll,
  hostSx,
}: ScrollBarProps) {
  const {
    scrollRef,
    trackRef,
    thumbSize,
    thumbPos,
    isVisible,
    isHorizontal,
    handleScroll,
    handleThumbMouseDown,
    handleTrackClick,
  } = useScrollbar(children, { direction })

  const handleScrollCombined = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      handleScroll()
      if (onScroll) {
        onScroll(e)
      }
    },
    [handleScroll, onScroll],
  )

  return (
    <Box
      sx={
        isHorizontal
          ? scrollbarStyles.containerHorizontal
          : scrollbarStyles.container
      }
    >
      <Box
        ref={scrollRef}
        className="scrollbar-host"
        onScroll={handleScrollCombined}
        sx={[
          isHorizontal
            ? scrollbarStyles.scrollHostHorizontal
            : scrollbarStyles.scrollHost,
          ...(Array.isArray(hostSx) ? hostSx : hostSx ? [hostSx] : []),
        ]}
      >
        {children}
      </Box>

      {isVisible && (
        <Box
          ref={trackRef}
          onClick={handleTrackClick}
          sx={[
            isHorizontal
              ? scrollbarStyles.scrollTrackHorizontal
              : scrollbarStyles.scrollTrack,
            ...(Array.isArray(trackSx) ? trackSx : trackSx ? [trackSx] : []),
          ]}
        >
          <Box
            onMouseDown={handleThumbMouseDown}
            sx={[
              isHorizontal
                ? scrollbarStyles.scrollThumbHorizontal
                : scrollbarStyles.scrollThumb,
              ...(Array.isArray(thumbSx) ? thumbSx : thumbSx ? [thumbSx] : []),
              isHorizontal
                ? { width: `${thumbSize}px`, left: `${thumbPos}px` }
                : { height: `${thumbSize}px`, top: `${thumbPos}px` },
            ]}
          />
        </Box>
      )}
    </Box>
  )
}

/**
 * Horizontal scroll component with fade edges, arrow navigation, and optional scrollbar
 */
export const ScrollView = ({
  children,
  fadeColor = '#222121',
  leftFadeColor,
  rightFadeColor,
  fadeGradient,
  fadeWidth,
  gap = 5,
  scrollAmount = 150,
  containerSx,
  contentSx,
  showScrollbar = false,
  showFade = true,
}: ScrollViewProps) => {
  const {
    scrollRef: arrowScrollRef,
    showLeftArrow,
    showRightArrow,
    scrollByAmount,
    handleScroll: handleArrowScroll,
  } = useHorizontalScroll(children)

  const isLeftFade = showFade && showLeftArrow
  const isRightFade = showFade && showRightArrow

  const finalLeftFadeColor = leftFadeColor ?? fadeColor
  const finalRightFadeColor = rightFadeColor ?? fadeColor

  const {
    trackRef,
    thumbSize: thumbWidth,
    thumbPos: thumbLeft,
    isVisible: scrollbarVisible,
    updateScrollbar,
    handleThumbMouseDown,
    handleTrackClick,
  } = useScrollbar(children, {
    direction: 'horizontal',
    enabled: showScrollbar,
    externalScrollRef: arrowScrollRef,
  })

  /** Combined scroll handler for arrows and scrollbar */
  const handleScroll = useCallback(() => {
    handleArrowScroll()
    updateScrollbar()
  }, [handleArrowScroll, updateScrollbar])

  return (
    <Box sx={styles.wrapper}>
      <Box
        sx={[
          styles.container,
          ...(Array.isArray(containerSx) ? containerSx : [containerSx]),
        ]}
      >
        {isLeftFade && (
          <Box
            sx={[styles.navArea, styles.navAreaLeft]}
            onClick={(e) => {
              e.stopPropagation()
              scrollByAmount(-scrollAmount)
            }}
          >
            <Box
              sx={[
                (theme: Theme) => ({
                  ...styles.fadeBg(theme, finalLeftFadeColor, 'left'),
                  ...(fadeGradient ? { background: fadeGradient('left') } : {}),
                  ...(fadeWidth ? styles.fadeWidthLeft(fadeWidth) : {}),
                }),
              ]}
            />
            <IconButton className="scroll-nav-btn" sx={styles.navButton}>
              <ChevronRightIcon
                style={{ transform: 'rotate(180deg)' }}
                fillColor={colors.text.white}
              />
            </IconButton>
          </Box>
        )}

        <Box
          ref={arrowScrollRef}
          onScroll={handleScroll}
          sx={[
            styles.scrollContainer,
            { gap: pxToRem(gap) },
            ...(Array.isArray(contentSx) ? contentSx : [contentSx]),
          ]}
        >
          {children}
        </Box>

        {isRightFade && (
          <Box
            sx={[styles.navArea, styles.navAreaRight]}
            onClick={(e) => {
              e.stopPropagation()
              scrollByAmount(scrollAmount)
            }}
          >
            <Box
              sx={[
                (theme: Theme) => ({
                  ...styles.fadeBg(theme, finalRightFadeColor, 'right'),
                  ...(fadeGradient
                    ? { background: fadeGradient('right') }
                    : {}),
                  ...(fadeWidth ? styles.fadeWidthRight(fadeWidth) : {}),
                }),
              ]}
            />
            <IconButton className="scroll-nav-btn" sx={styles.navButton}>
              <ChevronRightIcon fillColor={colors.text.white} />
            </IconButton>
          </Box>
        )}
      </Box>

      {/* Custom horizontal scrollbar */}
      {showScrollbar && scrollbarVisible && (
        <Box
          ref={trackRef}
          onClick={handleTrackClick}
          sx={styles.scrollbarTrack}
        >
          <Box
            onMouseDown={handleThumbMouseDown}
            sx={[
              styles.scrollbarThumb,
              { width: `${thumbWidth}px`, left: `${thumbLeft}px` },
            ]}
          />
        </Box>
      )}
    </Box>
  )
}
