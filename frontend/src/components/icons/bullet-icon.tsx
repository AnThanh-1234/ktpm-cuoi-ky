/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { memo } from 'react'

import type { SVGProps } from 'react'

const BulletIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={12}
    height={12}
    fill="none"
    viewBox="0 0 12 12"
    {...props}
  >
    <path
      fill={props.fill ?? '#0BF'}
      d="m6.148.105.553 1.535a6.09 6.09 0 0 0 3.66 3.66l1.535.553a.158.158 0 0 1 0 .296l-1.535.553a6.09 6.09 0 0 0-3.66 3.66l-.553 1.535a.158.158 0 0 1-.296 0l-.553-1.535a6.09 6.09 0 0 0-3.66-3.66L.104 6.15a.158.158 0 0 1 0-.296L1.639 5.3a6.09 6.09 0 0 0 3.66-3.66L5.852.105c.05-.14.247-.14.296 0"
    />
  </svg>
)
export default memo(BulletIcon)
