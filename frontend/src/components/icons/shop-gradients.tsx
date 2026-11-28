/*
 * Copyright (c) 2025 SSR
 * All rights reserved.
 */
import { memo } from 'react'

const ShopGradients = () => (
  <svg
    width="0"
    height="0"
    style={{ position: 'absolute', pointerEvents: 'none' }}
  >
    <defs>
      <linearGradient
        id="premium-gradient"
        x1="0"
        y1="0"
        x2="24"
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#FF8D28" />
        <stop offset="100%" stopColor="#FEEDA6" />
      </linearGradient>
      <linearGradient
        id="gift-gradient"
        x1="0"
        y1="0"
        x2="24"
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#00BBFF" />
        <stop offset="99.99%" stopColor="#118AE6" />
      </linearGradient>
      <linearGradient
        id="cosmetic-gradient"
        x1="0"
        y1="0"
        x2="24"
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#B46EFF" />
        <stop offset="100%" stopColor="#DDBEFF" />
      </linearGradient>
    </defs>
  </svg>
)

export default memo(ShopGradients)
