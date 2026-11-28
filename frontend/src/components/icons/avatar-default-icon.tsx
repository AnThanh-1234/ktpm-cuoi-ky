/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { memo, useId } from 'react'

import type { SVGProps } from 'react'

const AvatarDefaultIcon = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g clipPath="url(#clip0_10_1596)">
        <circle cx="20" cy="20" r="20" fill="#D6D6D6" />
        <ellipse cx="20" cy="15.1" rx="8" ry="8.1" fill="#A0A0A0" />
        <path
          d="M35 36.5C35 40.6421 27.732 41 20 41C12.268 41 5 40.6421 5 36.5C5 32.3579 12.268 26 20 26C27.732 26 35 32.3579 35 36.5Z"
          fill="#A0A0A0"
        />
      </g>
      <defs>
        <clipPath id="clip0_10_1596">
          <rect width="40" height="40" rx="20" fill="white" />
        </clipPath>
      </defs>
    </svg>
  )
}
export default memo(AvatarDefaultIcon)
