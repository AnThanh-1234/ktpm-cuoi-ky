/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { memo, useMemo } from 'react'

import type { SVGProps } from 'react'

interface ICrownIconProps extends SVGProps<SVGSVGElement> {
  startColor?: string
  endColor?: string
}

const CrownIcon = ({
  startColor = '#FFD500',
  endColor = '#DDAD00',
  ...props
}: ICrownIconProps) => {
  const gradientId = useMemo(
    () => `crown-gradient-${startColor}-${endColor}`,
    [],
  )

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={13}
      height={10}
      fill="none"
      viewBox="0 0 13 10"
      {...props}
    >
      <path
        fill={`url(#${gradientId})`}
        d="M9.903 5.265 6.5 0 3.097 5.265 0 2.395V10h13V2.395z"
      />
      <defs>
        <linearGradient
          id={gradientId}
          x1={0}
          x2={10.5}
          y1={5}
          y2={5}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset={0.596} stopColor={startColor} />
          <stop offset={1} stopColor={endColor} />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default memo(CrownIcon)
