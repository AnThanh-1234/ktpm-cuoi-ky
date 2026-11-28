import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgThumbUp = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={33}
    height={33}
    fill="none"
    viewBox="0 0 33 33"
    {...props}
  >
    <mask
      id="mask0_1219_33130"
      width={33}
      height={33}
      x={0}
      y={0}
      maskUnits="userSpaceOnUse"
      style={{
        maskType: 'alpha',
      }}
    >
      <path fill="#D9D9D9" d="M0 0h33v33H0z" />
    </mask>
    <g mask="url(#mask0_1219_33130)">
      <path
        fill="url(#paint0_linear_1219_33130)"
        d="M24.75 28.875H11V11l9.625-9.625 1.719 1.719q.24.24.395.653.155.412.155.79v.482L21.38 11h7.494q1.1 0 1.925.825t.825 1.925v2.75a2.8 2.8 0 0 1-.206 1.031l-4.125 9.694q-.31.687-1.032 1.169-.72.48-1.512.481M8.25 11v17.875h-5.5V11z"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_1219_33130"
        x1={2.75}
        x2={31.623}
        y1={15.121}
        y2={15.121}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#0BF" />
        <stop offset={1} stopColor="#118AE6" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgThumbUp)
export default Memo
