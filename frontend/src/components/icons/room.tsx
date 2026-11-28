import type { SVGProps } from 'react'
import { memo, useId } from 'react'
const SvgRoom = (props: SVGProps<SVGSVGElement>) => {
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
      <path
        fill={`url(#${id}-paint0_linear)`}
        d="M5 35v-3.333h3.333V8.333q0-1.374.98-2.354A3.2 3.2 0 0 1 11.667 5h16.666a3.2 3.2 0 0 1 2.355.98 3.2 3.2 0 0 1 .979 2.353v23.334H35V35zm20-3.333h3.333V8.333h-7.5V6.5q1.835.333 3 1.708Q25 9.583 25 11.417zm-6.667-10q.709 0 1.188-.48Q20 20.709 20 20q0-.708-.48-1.187-.478-.48-1.187-.48-.708 0-1.187.48-.48.479-.48 1.187t.48 1.188q.48.479 1.187.479"
      />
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
const Memo = memo(SvgRoom)
export default Memo
