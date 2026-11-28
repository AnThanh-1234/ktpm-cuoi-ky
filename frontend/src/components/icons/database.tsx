import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgDatabase = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={40}
    height={40}
    fill="none"
    viewBox="0 0 40 40"
    {...props}
  >
    <mask
      id="mask0_2193_9668"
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
    <g mask="url(#mask0_2193_9668)">
      <path
        fill="url(#paint0_linear_2193_9668)"
        d="M20 18.333q6.25 0 10.625-1.958Q35 14.416 35 11.667t-4.375-4.709Q26.25 5 20 5T9.375 6.958 5 11.667t4.375 4.708T20 18.333m0 4.167q1.709 0 4.27-.354A27.5 27.5 0 0 0 29.209 21q2.376-.792 4.084-2.062Q35 17.667 35 15.833V20q0 1.833-1.708 3.104-1.709 1.27-4.084 2.063-2.375.791-4.937 1.145-2.563.355-4.271.355t-4.27-.355a27.5 27.5 0 0 1-4.938-1.145q-2.376-.792-4.084-2.063Q5 21.834 5 20v-4.167q0 1.834 1.708 3.105 1.709 1.27 4.084 2.062t4.937 1.146T20 22.5m0 8.333q1.709 0 4.27-.354a27.5 27.5 0 0 0 4.938-1.146q2.376-.791 4.084-2.062T35 24.167v4.166q0 1.834-1.708 3.105-1.709 1.27-4.084 2.062t-4.937 1.146T20 35t-4.27-.354a27.5 27.5 0 0 1-4.938-1.146q-2.376-.792-4.084-2.062Q5 30.167 5 28.333v-4.166Q5 26 6.708 27.27q1.709 1.271 4.084 2.062 2.375.792 4.937 1.146t4.271.354"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_2193_9668"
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
const Memo = memo(SvgDatabase)
export default Memo
