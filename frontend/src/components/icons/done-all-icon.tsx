/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { memo } from 'react'

import type { SVGProps } from 'react'

const DoneAllIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={20}
    height={20}
    fill="none"
    viewBox="0 0 20 20"
    {...props}
  >
    <g fill="#AEAEB2" clipPath="url(#clip0_3171_61035)">
      <path d="M13.745 5.29a1 1 0 0 0-1.415-.011l-7.39 7.305-3.215-3.326A1.002 1.002 0 1 0 .28 10.645l.005.006 3.918 4.06a1 1 0 0 0 .712.3h.01a1 1 0 0 0 .702-.29l8.11-8.017c.391-.389.395-1.02.009-1.414m-3.53 9.416a1 1 0 0 0 .71.3h.01a1 1 0 0 0 .703-.289L19.748 6.7a1.002 1.002 0 0 0-1.403-1.425l-7.39 7.305-.263-.273a1.002 1.002 0 1 0-1.446 1.387l.005.006z" />
    </g>
    <defs>
      <clipPath id="clip0_3171_61035">
        <path fill="#fff" d="M0 0h20v20H0z" />
      </clipPath>
    </defs>
  </svg>
)

const Memo = memo(DoneAllIcon)
export default Memo
