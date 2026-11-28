import type { SVGProps } from 'react'
import { memo, useId } from 'react'
const SvgGame = (props: SVGProps<SVGSVGElement>) => {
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
          d="M7.583 31.667q-2.124 0-3.291-1.48-1.167-1.478-.875-3.604l1.75-12.5q.375-2.5 2.229-4.124Q9.25 8.334 11.75 8.334h16.5q2.5 0 4.354 1.625t2.23 4.125l1.75 12.5q.291 2.125-.876 3.604-1.166 1.479-3.291 1.479a4.2 4.2 0 0 1-1.625-.313q-.75-.312-1.375-.937l-3.75-3.75H14.333l-3.75 3.75q-.624.625-1.375.937-.75.313-1.625.313m20.75-10q.71 0 1.188-.48Q30 20.709 30 20t-.48-1.187q-.48-.48-1.188-.48t-1.187.48q-.48.48-.48 1.187t.48 1.188q.48.48 1.187.479m-3.333-5q.708 0 1.188-.48.479-.479.479-1.187t-.48-1.187q-.479-.48-1.187-.48t-1.187.48q-.48.48-.48 1.187t.48 1.188 1.187.479m-12.083 5h2.5V18.75h2.916v-2.5h-2.916v-2.916h-2.5v2.916H10v2.5h2.917z"
        />
      </g>
      <defs>
        <linearGradient
          id={`${id}-paint0_linear`}
          x1={3.358}
          x2={36.639}
          y1={19.997}
          y2={19.997}
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0BF" />
          <stop offset={1} stopColor="#118AE6" />
        </linearGradient>
      </defs>
    </svg>
  )
}
const Memo = memo(SvgGame)
export default Memo
