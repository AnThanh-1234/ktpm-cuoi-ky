/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { memo } from 'react'

import type { SVGProps } from 'react'

const UnreadNotificationIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={13}
    height={13}
    fill="none"
    viewBox="0 0 13 13"
    {...props}
  >
    <circle cx={6.5} cy={6.5} r={5.5} stroke="#0BF" strokeWidth={2} />
  </svg>
)
const Memo = memo(UnreadNotificationIcon)
export default Memo
