import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgIconRank3 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={34}
    height={28}
    fill="none"
    viewBox="0 0 34 28"
    {...props}
  >
    <path
      fill="url(#paint0_linear_5151_8372)"
      d="M25.9 14.741 17 0 8.1 14.741 0 6.705V28h34V6.705z"
    />
    <path
      fill="#fff"
      d="M16.595 23.653q-.87 0-1.56-.21-.69-.195-1.23-.54a5 5 0 0 1-.915-.795l1.035-1.395q.51.465 1.11.81.615.33 1.365.33.57 0 .99-.18a1.4 1.4 0 0 0 .66-.525q.24-.345.24-.84 0-.555-.27-.945-.255-.405-.915-.615t-1.86-.21v-1.59q1.02 0 1.605-.21.585-.225.825-.6.255-.39.255-.885 0-.645-.39-1.005-.39-.375-1.095-.375-.585 0-1.095.27-.495.255-.99.705l-1.14-1.365a6.6 6.6 0 0 1 1.545-.975 4.2 4.2 0 0 1 1.785-.375q1.065 0 1.875.345.825.345 1.275 1.005t.45 1.605q0 .9-.48 1.545t-1.365.99v.075q.615.165 1.11.54.51.36.795.915.3.555.3 1.29 0 1.005-.54 1.725-.525.72-1.425 1.11-.885.375-1.95.375"
    />
    <defs>
      <linearGradient
        id="paint0_linear_5151_8372"
        x1={0}
        x2={34.142}
        y1={7}
        y2={27.767}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0.087} stopColor="#945400" />
        <stop offset={1} stopColor="#492C06" />
      </linearGradient>
    </defs>
  </svg>
)
const Memo = memo(SvgIconRank3)
export default Memo
