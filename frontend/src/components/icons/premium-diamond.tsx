import type { SVGProps } from 'react'
import { memo } from 'react'

/** Decorative diamond stamped on a Premium NFT gift card */
const SvgPremiumDiamond = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={props.width ?? '42'}
    height={props.height ?? '25'}
    viewBox="0 0 42 25"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <mask
      id="premium_diamond_mask"
      style={{ maskType: 'luminance' }}
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="42"
      height="42"
    >
      <path
        d="M0 11.5595L29.8392 0L41.3987 29.8392L11.5595 41.3987L0 11.5595Z"
        fill="white"
      />
    </mask>
    <g mask="url(#premium_diamond_mask)">
      <path
        d="M8.91576 11.128L4.6136 20.8712L25.4604 32.9869L32.7044 9.98906L22.9612 5.6869L8.91576 11.128Z"
        stroke="url(#premium_diamond_paint0)"
        strokeMiterlimit="10"
        strokeLinejoin="round"
      />
      <path
        d="M13.3039 9.42794L13.3909 17.4708L25.4593 32.9872L23.925 13.39L18.5709 7.38753L13.3039 9.42794Z"
        stroke="url(#premium_diamond_paint1)"
        strokeMiterlimit="10"
        strokeLinejoin="round"
      />
      <path
        d="M4.61417 20.8733L32.705 9.99113"
        stroke="url(#premium_diamond_paint2)"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <linearGradient
        id="premium_diamond_paint0"
        x1="6.654"
        y1="26.1383"
        x2="34.7448"
        y2="15.2561"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF8D28" />
        <stop offset="1" stopColor="#FEEDA6" />
      </linearGradient>
      <linearGradient
        id="premium_diamond_paint1"
        x1="15.4313"
        y1="22.7379"
        x2="25.9654"
        y2="18.6571"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF8D28" />
        <stop offset="1" stopColor="#FEEDA6" />
      </linearGradient>
      <linearGradient
        id="premium_diamond_paint2"
        x1="4.43355"
        y1="20.4071"
        x2="32.5244"
        y2="9.52489"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF8D28" />
        <stop offset="1" stopColor="#FEEDA6" />
      </linearGradient>
    </defs>
  </svg>
)

const Memo = memo(SvgPremiumDiamond)
export default Memo
