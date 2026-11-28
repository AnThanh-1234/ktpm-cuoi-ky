import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgGift1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={props.width || '24'}
    height={props.height || '24'}
    viewBox="0 0 24 24"
    fill={props.fill || 'none'}
    xmlns="http://www.w3.org/2000/svg"
  >
    <mask
      id="mask0_22804_9606"
      mask-type="luminance"
      maskUnits="userSpaceOnUse"
      x="0"
      y="0"
      width="24"
      height="24"
    >
      <path d="M0 0H24V24H0V0Z" fill="white" />
    </mask>
    <g mask="url(#mask0_22804_9606)">
      <path
        d="M6.35156 2.11523L0.703125 7.76367L12 21.8848L23.2969 7.76367L17.6484 2.11523H6.35156Z"
        stroke={props.stroke || '#C6C6C6'}
        strokeWidth="1.40625"
        strokeMiterlimit="10"
        strokeLinejoin="round"
      />
      <path
        d="M9.88181 2.11523L7.76367 7.76367L12 21.8848L16.2363 7.76367L14.1181 2.11523H9.88181Z"
        stroke={props.stroke || '#C6C6C6'}
        strokeWidth="1.40625"
        strokeMiterlimit="10"
        strokeLinejoin="round"
      />
      <path
        d="M0.703125 7.76367H23.2969"
        stroke={props.stroke || '#C6C6C6'}
        strokeWidth="1.40625"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
)
const Memo = memo(SvgGift1)
export default Memo
