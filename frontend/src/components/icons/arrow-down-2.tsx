import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgArrowUpOutline = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill={props.fill}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <rect
      width="48"
      height="48"
      rx="24"
      fill="url(#paint0_linear_8818_57221)"
    />
    <path
      d="M23.9998 32H23.9968C23.8628 32 23.7348 31.973 23.6188 31.925C23.4998 31.876 23.3888 31.804 23.2928 31.707L16.2928 24.707C15.9018 24.316 15.9018 23.684 16.2928 23.293C16.6838 22.902 17.3158 22.902 17.7068 23.293L22.9998 28.586V17C22.9998 16.448 23.4478 16 23.9998 16C24.5518 16 24.9998 16.448 24.9998 17V28.586L30.2928 23.293C30.6838 22.902 31.3158 22.902 31.7068 23.293C32.0978 23.684 32.0978 24.316 31.7068 24.707L24.7068 31.707C24.6108 31.804 24.4988 31.876 24.3808 31.925C24.2648 31.973 24.1368 32 24.0028 32H23.9998Z"
      fill="#1A1A1A"
    />
    <defs>
      <linearGradient
        id="paint0_linear_8818_57221"
        x1="0"
        y1="23.994"
        x2="47.9967"
        y2="23.994"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#00BBFF" />
        <stop offset="1" stopColor="#118AE6" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgArrowUpOutline)
export default Memo
