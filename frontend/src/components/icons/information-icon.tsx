/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import type { SVGProps } from 'react'
import { memo } from 'react'

const InformationIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={10}
    height={10}
    fill="none"
    viewBox="0 0 10 10"
    {...props}
  >
    <path
      fill="#fff"
      fillRule="evenodd"
      d="M4.583.833a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5M0 4.583a4.583 4.583 0 1 1 9.167 0 4.583 4.583 0 0 1-9.167 0m4.167-1.666c0-.23.186-.417.416-.417h.005a.417.417 0 0 1 0 .833h-.005a.417.417 0 0 1-.416-.416m.416 1.25c.23 0 .417.186.417.416V6.25a.417.417 0 0 1-.833 0V4.583c0-.23.186-.416.416-.416"
      clipRule="evenodd"
    />
  </svg>
)

const Memo = memo(InformationIcon)
export default Memo
