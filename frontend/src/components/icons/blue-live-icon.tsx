import type { SVGProps } from 'react'
import { memo } from 'react'

const BlueLiveIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={46}
    height={46}
    fill="none"
    viewBox="0 0 46 46"
    {...props}
  >
    <g filter="url(#filter0_dd_1978_59614)">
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
        d="M25.615 11.595a.75.75 0 0 1 .359.852l-1.992 7.303h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H14.75a.751.751 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143"
        clipRule="evenodd"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_1978_59614"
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
        id="filter0_dd_1978_59614"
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
          result="effect1_dropShadow_1978_59614"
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
          result="effect1_dropShadow_1978_59614"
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
          in2="effect1_dropShadow_1978_59614"
          mode="normal"
          result="effect2_dropShadow_1978_59614"
        />
        <feBlend
          in="SourceGraphic"
          in2="effect2_dropShadow_1978_59614"
          mode="normal"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
)

export default memo(BlueLiveIcon)
