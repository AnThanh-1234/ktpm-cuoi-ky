import type { SVGProps } from 'react'
import { memo, useId } from 'react'
const SvgSports = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={40}
      height={40}
      fill="none"
      viewBox="0 0 40 40"
      {...props}
    >
      <mask
        id={`${id}-mask`}
        width={40}
        height={40}
        x={0}
        y={0}
        maskUnits="userSpaceOnUse"
        style={{
          maskType: 'alpha',
        }}
      >
        <path fill="#D9D9D9" d="M0 0h40v40H0z" />
      </mask>
      <g mask={`url(#${id}-mask)`}>
        <path
          fill={`url(#${id}-paint0_linear)`}
          d="M15.667 7.857V5h8.666v2.857zm2.889 15.714h2.888V15h-2.888zM20 35q-2.672 0-5.037-1.018a13.3 13.3 0 0 1-4.135-2.768 13.1 13.1 0 0 1-2.799-4.089A12.2 12.2 0 0 1 7 22.143Q7 19.5 8.03 17.16a13.1 13.1 0 0 1 2.798-4.09 13.3 13.3 0 0 1 4.135-2.767A12.6 12.6 0 0 1 20 9.286q2.24 0 4.297.714a14.1 14.1 0 0 1 3.864 2.071l2.022-2 2.023 2-2.023 2a13.8 13.8 0 0 1 2.095 3.822q.722 2.036.722 4.25 0 2.643-1.03 4.982a13.1 13.1 0 0 1-2.798 4.09 13.3 13.3 0 0 1-4.134 2.767A12.6 12.6 0 0 1 20 35"
        />
      </g>
      <defs>
        <linearGradient
          id={`${id}-paint0_linear`}
          x1={7}
          x2={32.998}
          y1={19.996}
          y2={19.996}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0BF" />
          <stop offset={1} stopColor="#118AE6" />
        </linearGradient>
      </defs>
    </svg>
  )
}
const Memo = memo(SvgSports)
export default Memo
