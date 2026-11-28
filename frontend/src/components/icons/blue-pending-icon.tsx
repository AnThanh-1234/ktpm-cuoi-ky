import type { SVGProps } from 'react'
import { memo } from 'react'

const BluePendingIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={46}
    height={46}
    fill="none"
    viewBox="0 0 46 46"
    {...props}
  >
    <g filter="url(#filter0_dd_1978_59622)">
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
        fillRule="evenodd"
        d="M23 12.25A9.75 9.75 0 0 0 13.25 22 9.75 9.75 0 0 0 23 31.75 9.75 9.75 0 0 0 32.75 22 9.75 9.75 0 0 0 23 12.25m.75 3.75a.75.75 0 1 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 1 0 0-1.5h-3.75z"
        clipRule="evenodd"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_1978_59622"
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
        id="filter0_dd_1978_59622"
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
          result="effect1_dropShadow_1978_59622"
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
          result="effect1_dropShadow_1978_59622"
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
          in2="effect1_dropShadow_1978_59622"
          mode="normal"
          result="effect2_dropShadow_1978_59622"
        />
        <feBlend
          in="SourceGraphic"
          in2="effect2_dropShadow_1978_59622"
          mode="normal"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
)

export default memo(BluePendingIcon)
