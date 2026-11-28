import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgIconRank2 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={34}
    height={28}
    fill="none"
    viewBox="0 0 34 28"
    {...props}
  >
    <path
      fill="url(#paint0_linear_5151_8328)"
      d="M25.9 14.741 17 0 8.1 14.741 0 6.705V28h34V6.705z"
    />
    <path
      fill="url(#paint1_linear_5151_8328)"
      d="M25.9 14.741 17 0 8.1 14.741 0 6.705V28h34V6.705z"
    />
    <path
      fill="#fff"
      d="M13.145 23.443v-1.275q1.515-1.35 2.58-2.505 1.08-1.155 1.65-2.145.57-1.005.57-1.86 0-.54-.195-.945t-.57-.615q-.36-.225-.9-.225-.6 0-1.11.345a5 5 0 0 0-.915.795l-1.23-1.185q.78-.84 1.59-1.26.825-.435 1.95-.435 1.05 0 1.83.435.795.42 1.23 1.185t.435 1.8q0 1.005-.51 2.055-.495 1.035-1.335 2.07t-1.86 2.04q.435-.06.93-.09.51-.045.9-.045h2.4v1.86z"
    />
    <defs>
      <linearGradient
        id="paint0_linear_5151_8328"
        x1={0}
        x2={34.145}
        y1={6.5}
        y2={27.767}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FFE030" />
        <stop offset={0.755} stopColor="#857502" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_5151_8328"
        x1={0}
        x2={34.142}
        y1={7}
        y2={27.767}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0.087} stopColor="#DCDCDC" />
        <stop offset={0.591} stopColor="#767676" />
        <stop offset={1} stopColor="#5A5A5A" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgIconRank2)
export default Memo
