import type { SVGProps } from 'react'
import { memo } from 'react'

const BlueScheduleIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={46}
    height={46}
    fill="none"
    viewBox="0 0 46 46"
    {...props}
  >
    <g filter="url(#filter0_dd_1978_59605)">
      <rect width={40} height={40} x={3} y={2} fill="currentColor" rx={20} />
      <rect
        width={39}
        height={39}
        x={3.5}
        y={2.5}
        stroke="#fff"
        strokeOpacity={0.09}
        rx={19.5}
      />
      <path
        fill="#1D1D1D"
        d="M23.75 22.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m-5.25 3a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5m.75 1.5a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m1.5-1.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5m.75 1.5a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m1.5-1.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5m.75 1.5a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m1.5-1.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5m.75 1.5a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m1.5-1.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5m-1.5-3a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0m1.5.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5"
      />
      <path
        fill="#1D1D1D"
        fillRule="evenodd"
        d="M17.75 12.25a.75.75 0 0 1 .75.75v1.5h9V13a.75.75 0 1 1 1.5 0v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3h-13.5a3 3 0 0 1-3-3V17.5a3 3 0 0 1 3-3H17V13a.75.75 0 0 1 .75-.75m13.5 9a1.5 1.5 0 0 0-1.5-1.5h-13.5a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5z"
        clipRule="evenodd"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_1978_59605"
        x1={3}
        x2={42.997}
        y1={21.995}
        y2={21.995}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#0BF" />
        <stop offset={1} stopColor="#118AE6" />
      </linearGradient>
      <filter
        id="filter0_dd_1978_59605"
        width={46}
        height={46}
        x={0}
        y={0}
        colorInterpolationFilters="sRGB"
        filterUnits="userSpaceOnUse"
      >
        <feFlood floodOpacity={0} result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          result="hardAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
        />
        <feMorphology
          in="SourceAlpha"
          operator="erode"
          radius={1}
          result="effect1_dropShadow_1978_59605"
        />
        <feOffset dy={1} />
        <feGaussianBlur stdDeviation={1} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 0"
        />
        <feBlend
          in2="BackgroundImageFix"
          mode="normal"
          result="effect1_dropShadow_1978_59605"
        />
        <feColorMatrix
          in="SourceAlpha"
          result="hardAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
        />
        <feOffset dy={1} />
        <feGaussianBlur stdDeviation={1.5} />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 0"
        />
        <feBlend
          in2="effect1_dropShadow_1978_59605"
          mode="normal"
          result="effect2_dropShadow_1978_59605"
        />
        <feBlend
          in="SourceGraphic"
          in2="effect2_dropShadow_1978_59605"
          mode="normal"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
)

export default memo(BlueScheduleIcon)
