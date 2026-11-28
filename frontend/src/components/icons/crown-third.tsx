import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgCrownThird = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={13}
    height={10}
    fill="none"
    viewBox="0 0 13 10"
    {...props}
  >
    <path
      fill="url(#paint0_linear_1344_32015)"
      d="M9.903 5.265 6.5 0 3.097 5.265 0 2.395V10h13V2.395z"
    />
    <defs>
      <linearGradient
        id="paint0_linear_1344_32015"
        x1={0}
        x2={10.5}
        y1={5}
        y2={5}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0.596} stopColor="#D17107" />
        <stop offset={1} stopColor="#B55E00" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgCrownThird)
export default Memo
