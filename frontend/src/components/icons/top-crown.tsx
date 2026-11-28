import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgTopCrown = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={19}
    height={15}
    fill="none"
    viewBox="0 0 19 15"
    {...props}
  >
    <path
      fill="url(#paint0_linear_537_13189)"
      d="M14.474 7.897 9.5 0 4.526 7.897 0 3.592V15h19V3.592z"
    />
    <defs>
      <linearGradient
        id="paint0_linear_537_13189"
        x1={0}
        x2={15.346}
        y1={7.5}
        y2={7.5}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0.596} stopColor="#D9D8D6" />
        <stop offset={1} stopColor="#A4A39F" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgTopCrown)
export default Memo
