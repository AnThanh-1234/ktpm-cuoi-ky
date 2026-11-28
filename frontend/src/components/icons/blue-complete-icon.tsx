import type { SVGProps } from 'react'
import { memo } from 'react'

const BlueCompleteIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={46}
    height={46}
    fill="none"
    viewBox="0 0 46 46"
    {...props}
  >
    <g filter="url(#filter0_dd_1978_59630)">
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
        d="M16.166 12.622v.858a48 48 0 0 0-3.072.543.75.75 0 0 0-.583.859 6.75 6.75 0 0 0 6.137 5.6 6.7 6.7 0 0 0 2.744 1.346 6.7 6.7 0 0 1-1.113 3.173h-.74c-1.036 0-1.875.84-1.875 1.875v2.625h-.75a2.25 2.25 0 0 0-2.25 2.25c0 .414.337.75.75.75h15a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-2.25-2.25h-.75v-2.625c0-1.036-.84-1.875-1.875-1.875h-.739a6.7 6.7 0 0 1-1.111-3.173 6.7 6.7 0 0 0 2.742-1.347 6.75 6.75 0 0 0 6.14-5.6.75.75 0 0 0-.585-.858 47 47 0 0 0-3.07-.543v-.859a.75.75 0 0 0-.659-.744 49 49 0 0 0-6.093-.377c-2.062 0-4.096.128-6.093.377a.75.75 0 0 0-.657.744zm0 2.629c0 1.196.311 2.32.857 3.294a5.27 5.27 0 0 1-2.863-3.207q.999-.195 2.006-.343zm13.5 0v-.256q1.011.15 2.006.343a5.27 5.27 0 0 1-2.864 3.207 6.7 6.7 0 0 0 .858-3.294"
        clipRule="evenodd"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_1978_59630"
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
        id="filter0_dd_1978_59630"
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
          result="effect1_dropShadow_1978_59630"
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
          result="effect1_dropShadow_1978_59630"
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
          in2="effect1_dropShadow_1978_59630"
          mode="normal"
          result="effect2_dropShadow_1978_59630"
        />
        <feBlend
          in="SourceGraphic"
          in2="effect2_dropShadow_1978_59630"
          mode="normal"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
)

export default memo(BlueCompleteIcon)
