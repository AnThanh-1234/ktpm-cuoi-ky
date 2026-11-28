import type { SVGProps } from 'react'
import { memo } from 'react'

const GoldenTrophyIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={19}
    height={19}
    fill="none"
    viewBox="0 0 19 19"
    {...props}
  >
    <path
      fill="#1C1B1F"
      d="M4.167 18.75v-2.083h4.166v-3.23a5.6 5.6 0 0 1-2.278-1.08 4.67 4.67 0 0 1-1.472-1.992 5.06 5.06 0 0 1-3.268-1.706Q0 7.187 0 5.209V4.166q0-.86.612-1.472a2 2 0 0 1 1.471-.612h2.084V0h10.416v2.083h2.084q.86 0 1.471.612t.612 1.472v1.041q0 1.98-1.315 3.45a5.06 5.06 0 0 1-3.268 1.707 4.67 4.67 0 0 1-1.472 1.992q-1.002.795-2.278 1.08v3.23h4.166v2.083zm0-10.625V4.167H2.083v1.041q0 .99.573 1.784.574.794 1.51 1.133m10.416 0a3.13 3.13 0 0 0 1.51-1.133q.574-.795.574-1.784V4.167h-2.084z"
    />
    <path
      fill="url(#paint0_linear_1978_59677)"
      d="M4.167 18.75v-2.083h4.166v-3.23a5.6 5.6 0 0 1-2.278-1.08 4.67 4.67 0 0 1-1.472-1.992 5.06 5.06 0 0 1-3.268-1.706Q0 7.187 0 5.209V4.166q0-.86.612-1.472a2 2 0 0 1 1.471-.612h2.084V0h10.416v2.083h2.084q.86 0 1.471.612t.612 1.472v1.041q0 1.98-1.315 3.45a5.06 5.06 0 0 1-3.268 1.707 4.67 4.67 0 0 1-1.472 1.992q-1.002.795-2.278 1.08v3.23h4.166v2.083zm0-10.625V4.167H2.083v1.041q0 .99.573 1.784.574.794 1.51 1.133m10.416 0a3.13 3.13 0 0 0 1.51-1.133q.574-.795.574-1.784V4.167h-2.084z"
    />
    <defs>
      <linearGradient
        id="paint0_linear_1978_59677"
        x1={9.06}
        x2={17.122}
        y1={18.75}
        y2={7.825}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0.269} stopColor="#FFD500" />
        <stop offset={0.461} stopColor="#FEF6DB" />
        <stop offset={0.692} stopColor="#DDAD00" />
      </linearGradient>
    </defs>
  </svg>
)

export default memo(GoldenTrophyIcon)
