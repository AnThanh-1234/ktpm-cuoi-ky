import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgIconRank1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={34}
    height={28}
    fill="none"
    viewBox="0 0 34 28"
    {...props}
  >
    <path
      fill="url(#paint0_linear_5151_8282)"
      d="M25.9 14.741 17 0 8.1 14.741 0 6.705V28h34V6.705z"
    />
    <path
      fill="#fff"
      d="M13.73 23.443v-1.785h2.385v-7.02h-2.01v-1.365c1.11-.21 1.875-.495 2.58-.93h1.635v9.315h2.085v1.785z"
    />
    <defs>
      <linearGradient
        id="paint0_linear_5151_8282"
        x1={0}
        x2={34.145}
        y1={6.5}
        y2={27.767}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FFE030" />
        <stop offset={0.755} stopColor="#857502" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgIconRank1)
export default Memo
