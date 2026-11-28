import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgStepArrow = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="16"
    viewBox="0 0 20 16"
    fill="none"
  >
    <path
      d="M12 0L10.6 1.4L16.2 7H0V9H16.2L10.6 14.6L12 16L20 8L12 0Z"
      fill="url(#paint0_linear_4261_76598)"
    />
    <defs>
      <linearGradient
        id="paint0_linear_4261_76598"
        x1="0"
        y1="8"
        x2="20"
        y2="8"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="white" stopOpacity="0" />
        <stop offset="1" stopColor="#00BBFF" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgStepArrow)
export default Memo
