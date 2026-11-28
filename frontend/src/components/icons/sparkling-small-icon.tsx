import type { SVGProps } from 'react'
import { memo } from 'react'

const SparklingSmallIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={6}
    height={6}
    fill="none"
    viewBox="0 0 6 6"
    {...props}
  >
    <path
      fill="#000"
      d="M5.29 2.645q-2.645 0-2.645 2.644 0-2.644-2.645-2.644 2.645 0 2.645-2.645 0 2.645 2.644 2.645"
    />
    <path
      fill="url(#paint0_linear_1978_59696)"
      d="M5.29 2.645q-2.645 0-2.645 2.644 0-2.644-2.645-2.644 2.645 0 2.645-2.645 0 2.645 2.644 2.645"
    />
    <defs>
      <linearGradient
        id="paint0_linear_1978_59696"
        x1={2.556}
        x2={4.83}
        y1={5.289}
        y2={2.207}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0.269} stopColor="#FFD500" />
        <stop offset={0.461} stopColor="#FEF6DB" />
        <stop offset={0.692} stopColor="#DDAD00" />
      </linearGradient>
    </defs>
  </svg>
)

export default memo(SparklingSmallIcon)
