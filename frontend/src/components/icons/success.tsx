import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgSuccess = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={80}
    height={80}
    fill="none"
    viewBox="0 0 80 80"
    {...props}
  >
    <g clipPath="url(#clip0_537_15347)">
      <circle cx={40} cy={40} r={40} fill="#B6E6F4" />
      <path
        fill="url(#paint0_linear_537_15347)"
        d="M64.264 34.731q-1.652-1.606-3.31-3.223-.048-2.245-.118-4.494c-.063-2.005-.928-3.917-2.416-5.405a8.05 8.05 0 0 0-5.414-2.41 435 435 0 0 0-4.503-.116q-1.628-1.65-3.223-3.302a7.21 7.21 0 0 0-10.558 0 456 456 0 0 1-3.23 3.31q-2.25.043-4.5.115c-4.133.14-7.689 3.69-7.83 7.813a430 430 0 0 0-.117 4.493 946 946 0 0 1-3.31 3.22c-1.47 1.43-2.297 3.293-2.297 5.268a7.3 7.3 0 0 0 2.296 5.269 944 944 0 0 1 3.311 3.217q.047 2.25.117 4.498c.063 2.008.929 3.916 2.415 5.405a8.06 8.06 0 0 0 5.415 2.41q2.253.07 4.503.116a454 454 0 0 1 3.224 3.304 7.22 7.22 0 0 0 10.562 0q1.604-1.65 3.227-3.305 2.25-.045 4.5-.116c4.131-.14 7.689-3.692 7.83-7.812q.069-2.245.117-4.492 1.658-1.62 3.31-3.227A7.32 7.32 0 0 0 66.563 40c0-1.978-.826-3.84-2.298-5.269"
      />
      <path
        fill="url(#paint1_linear_537_15347)"
        d="M53.208 36.638a2610 2610 0 0 0-13.492 14.12 3.9 3.9 0 0 1-2.827 1.22h-.014a3.97 3.97 0 0 1-2.83-1.215c-2.389-2.467-4.795-4.932-7.187-7.378a3.87 3.87 0 0 1 .08-5.537 3.975 3.975 0 0 1 5.598.07q2.142 2.197 4.294 4.408c3.55-3.719 7.115-7.458 10.625-11.146 1.49-1.562 3.976-1.593 5.575-.08 1.598 1.512 1.68 3.979.178 5.538"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_537_15347"
        x1={13.438}
        x2={66.559}
        y1={39.993}
        y2={39.993}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#0BF" />
        <stop offset={1} stopColor="#118AE6" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_537_15347"
        x1={46.538}
        x2={33.686}
        y1={43.938}
        y2={31.087}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#BCE4ED" />
        <stop offset={0.57} stopColor="#fff" />
        <stop offset={1} stopColor="#fff" />
      </linearGradient>
      <clipPath id="clip0_537_15347">
        <path fill="#fff" d="M0 0h80v80H0z" />
      </clipPath>
    </defs>
  </svg>
)
const Memo = memo(SvgSuccess)
export default Memo
