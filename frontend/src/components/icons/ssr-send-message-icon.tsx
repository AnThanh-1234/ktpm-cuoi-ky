/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { memo } from 'react'

import type { SVGProps } from 'react'

const SSRSendMessageIcon = (
  props: SVGProps<SVGSVGElement>,
): React.JSX.Element => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={14}
    fill="none"
    viewBox="0 0 16 14"
    {...props}
  >
    <path
      fill="#A0A0A0"
      d="M.7 13.428a.5.5 0 0 1-.7-.458V.499A.5.5 0 0 1 .7.04l14.253 6.235a.5.5 0 0 1 0 .916zm.984-2.319 8.935-3.917a.5.5 0 0 0 0-.916L1.684 2.36v2.676a.5.5 0 0 0 .375.484l2.815.731c.499.13.499.839 0 .968l-2.815.732a.5.5 0 0 0-.375.484z"
    />
  </svg>
)
export default memo(SSRSendMessageIcon)
