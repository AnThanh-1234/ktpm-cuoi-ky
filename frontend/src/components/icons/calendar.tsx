import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgCalendar = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="25"
    height="25"
    viewBox="0 0 25 25"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M4.9687 23.3023C4.36608 23.3023 3.8502 23.0877 3.42106 22.6585C2.99191 22.2294 2.77734 21.7135 2.77734 21.1109V5.77139C2.77734 5.16876 2.99191 4.65288 3.42106 4.22374C3.8502 3.7946 4.36608 3.58003 4.9687 3.58003H6.06438V1.38867H8.25574V3.58003H17.0212V1.38867H19.2125V3.58003H20.3082C20.9108 3.58003 21.4267 3.7946 21.8559 4.22374C22.285 4.65288 22.4996 5.16876 22.4996 5.77139V21.1109C22.4996 21.7135 22.285 22.2294 21.8559 22.6585C21.4267 23.0877 20.9108 23.3023 20.3082 23.3023H4.9687ZM4.9687 21.1109H20.3082V10.1541H4.9687V21.1109Z"
      fill="url(#paint0_linear_1978_61958)"
    />
    <defs>
      <linearGradient
        id="paint0_linear_1978_61958"
        x1="2.77734"
        y1="12.3427"
        x2="22.4982"
        y2="12.3427"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#00BBFF" />
        <stop offset="1" stopColor="#118AE6" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgCalendar)
export default Memo
