import type { SVGProps } from 'react'
import { memo, useId } from 'react'
const SvgNews = (props: SVGProps<SVGSVGElement>) => {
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
          d="M8.333 35a3.2 3.2 0 0 1-2.354-.98A3.2 3.2 0 0 1 5 31.668V8.333q0-1.374.98-2.354A3.2 3.2 0 0 1 8.332 5h18.334L35 13.333v18.334a3.2 3.2 0 0 1-.98 2.354 3.2 3.2 0 0 1-2.353.979zm3.334-6.667h16.666V25H11.667zm0-6.666h16.666v-3.334H11.667zM25 15h6.667L25 8.333zm-13.333 0H20v-3.333h-8.333z"
        />
      </g>
      <defs>
        <linearGradient
          id={`${id}-paint0_linear`}
          x1={5}
          x2={34.998}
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
const Memo = memo(SvgNews)
export default Memo
