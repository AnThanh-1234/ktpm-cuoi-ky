import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgMainIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={40}
    height={40}
    fill="none"
    viewBox="0 0 40 40"
    {...props}
  >
    <mask
      id="mask0_1313_10784"
      width={40}
      height={40}
      x={0}
      y={1}
      maskUnits="userSpaceOnUse"
      style={{
        maskType: 'alpha',
      }}
    >
      <path fill="#D9D9D9" d="M0 1h40v40H0z" />
    </mask>
    <g mask="url(#mask0_1313_10784)">
      <path
        fill="url(#paint0_linear_1313_10784)"
        d="M6.67 24.333q0-4.375 2.083-7.791t4.584-5.75 4.583-3.563L20.003 6v5.5q0 1.541 1.042 2.438 1.041.895 2.333.895.71 0 1.354-.291.646-.292 1.188-.959l.75-.916q3 1.749 4.833 4.854t1.834 6.812q0 3.667-1.792 6.688t-4.708 4.77a8.3 8.3 0 0 0 1.104-2.187 7.9 7.9 0 0 0 .396-2.52q0-1.668-.625-3.146a8.3 8.3 0 0 0-1.792-2.646L20.003 19.5l-5.875 5.792a8.5 8.5 0 0 0-1.833 2.666 7.85 7.85 0 0 0-.625 3.125q0 1.335.396 2.521.396 1.188 1.104 2.188-2.916-1.75-4.708-4.771T6.67 24.333m13.333-.166 3.542 3.458q.708.708 1.083 1.583a4.7 4.7 0 0 1 .375 1.875q0 2.041-1.458 3.48Q22.087 36 20.003 36t-3.541-1.437q-1.46-1.439-1.459-3.48 0-.959.375-1.854a5 5 0 0 1 1.084-1.604z"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_1313_10784"
        x1={6.67}
        x2={33.335}
        y1={20.996}
        y2={20.996}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#0BF" />
        <stop offset={1} stopColor="#118AE6" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgMainIcon)
export default Memo
