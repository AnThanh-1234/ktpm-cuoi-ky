import type { SVGProps } from 'react'
import { memo } from 'react'

const PlusCircleIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={18}
    height={18}
    fill="none"
    viewBox="0 0 18 18"
    {...props}
  >
    <rect width={18} height={18} fill="url(#paint0_linear_1978_59931)" rx={9} />
    <path
      fill="#222"
      d="M4.137 9.894V8.306H8.22l-.014-4.069h1.588V8.32l4.069-.014v1.588l-4.07-.014v4.083H8.207l.014-4.069z"
    />
    <defs>
      <linearGradient
        id="paint0_linear_1978_59931"
        x1={0}
        x2={17.999}
        y1={8.998}
        y2={8.998}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#0BF" />
        <stop offset={1} stopColor="#118AE6" />
      </linearGradient>
    </defs>
  </svg>
)

export default memo(PlusCircleIcon)
