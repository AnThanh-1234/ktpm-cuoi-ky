import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgExclamationMark = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={100}
    height={100}
    fill="none"
    viewBox="0 0 100 100"
    {...props}
  >
    <g clipPath="url(#clip0_1219_46119)">
      <path
        fill="#8E8E93"
        d="M50 100c27.614 0 50-22.386 50-50S77.614 0 50 0 0 22.386 0 50s22.386 50 50 50"
      />
      <path
        fill="#fff"
        d="M50 60a7.01 7.01 0 0 1-7.004-6.73l-.924-23.329a7.01 7.01 0 0 1 7.004-7.285h1.847a7.01 7.01 0 0 1 7.004 7.285l-.923 23.329A7.01 7.01 0 0 1 50 60M56.996 70.346a6.998 6.998 0 1 0-13.996 0 6.998 6.998 0 0 0 13.996 0"
      />
    </g>
    <defs>
      <clipPath id="clip0_1219_46119">
        <path fill="#fff" d="M0 0h100v100H0z" />
      </clipPath>
    </defs>
  </svg>
)
const Memo = memo(SvgExclamationMark)
export default Memo
