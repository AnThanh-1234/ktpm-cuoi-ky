import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgActiveMedalIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={30}
    height={30}
    fill="none"
    viewBox="0 0 30 30"
    {...props}
  >
    <mask
      id="mask0_1313_17813"
      width={30}
      height={30}
      x={0}
      y={0}
      maskUnits="userSpaceOnUse"
      style={{
        maskType: 'alpha',
      }}
    >
      <path fill="#D9D9D9" d="M0 0h30v30H0z" />
    </mask>
    <g mask="url(#mask0_1313_17813)">
      <path
        fill="url(#paint0_linear_1313_17813)"
        d="M15 20.708q4.687 0 7.969-1.469 3.28-1.468 3.281-3.531 0-2.062-3.281-3.531T15 10.708t-7.969 1.469q-3.28 1.469-3.281 3.531 0 2.062 3.281 3.531T15 20.708m0 3.125q1.281 0 3.203-.266a20.6 20.6 0 0 0 3.703-.859q1.782-.594 3.063-1.547t1.281-2.328v3.125q0 1.376-1.281 2.328-1.281.953-3.063 1.547a20.6 20.6 0 0 1-3.703.86q-1.922.264-3.203.265-1.281 0-3.203-.266a20.6 20.6 0 0 1-3.703-.859q-1.782-.594-3.063-1.547T3.75 21.958v-3.125q0 1.376 1.281 2.328 1.281.953 3.063 1.547 1.781.593 3.703.86 1.922.264 3.203.265"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_1313_17813"
        x1={3.75}
        x2={26.248}
        y1={21.955}
        y2={21.955}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0.25} stopColor="#EFBF01" stopOpacity={0.984} />
        <stop offset={0.5} stopColor="#FEEDA6" />
        <stop offset={0.75} stopColor="#EFBF01" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgActiveMedalIcon)
export default Memo
