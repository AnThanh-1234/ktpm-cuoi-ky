import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgGoldCrown = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={23}
    height={19}
    viewBox="0 0 23 19"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M17.5209 9.97186L11.5 0L5.47912 9.97186L0 4.53563V18.9412H11.5H23V4.53563L17.5209 9.97186Z"
      fill="url(#paint0_linear_7563_14676)"
    />
    <defs>
      <linearGradient
        id="paint0_linear_7563_14676"
        x1="1.7098e-08"
        y1="4.39706"
        x2="23.0984"
        y2="18.7833"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FFE030" />
        <stop offset="0.754808" stopColor="#857502" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgGoldCrown)
export default Memo
