import type { SVGProps } from 'react'
import { memo } from 'react'

const SparklingLargeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={8}
    height={12}
    fill="none"
    viewBox="0 0 8 12"
    {...props}
  >
    <path
      fill="#000"
      d="M7.934 5.95q-3.967 0-3.967 5.95 0-5.95-3.967-5.95 3.967 0 3.967-5.95 0 5.95 3.967 5.95"
    />
    <path
      fill="url(#paint0_linear_1978_59689)"
      d="M7.934 5.95q-3.967 0-3.967 5.95 0-5.95-3.967-5.95 3.967 0 3.967-5.95 0 5.95 3.967 5.95"
    />
    <defs>
      <linearGradient
        id="paint0_linear_1978_59689"
        x1={3.834}
        x2={9.161}
        y1={11.901}
        y2={7.088}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0.269} stopColor="#FFD500" />
        <stop offset={0.461} stopColor="#FEF6DB" />
        <stop offset={0.692} stopColor="#DDAD00" />
      </linearGradient>
    </defs>
  </svg>
)

export default memo(SparklingLargeIcon)
