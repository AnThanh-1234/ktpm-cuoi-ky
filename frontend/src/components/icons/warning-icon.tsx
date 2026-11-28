import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgWarningIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <g clipPath="url(#clip0_537_14396)">
      <path
        fill="#EE404C"
        d="M12 1.078a2.05 2.05 0 0 1 1.773 1.024l9.952 17.238a2.047 2.047 0 0 1-1.774 3.071H2.047A2.048 2.048 0 0 1 .273 19.34l9.954-17.238A2.05 2.05 0 0 1 12 1.078m0 16a1.287 1.287 0 1 0 0 2.574 1.287 1.287 0 0 0 0-2.575m-.13-9.661c-.639 0-1.157.518-1.157 1.157v5.532c0 .64.518 1.158 1.157 1.158h.26c.64 0 1.157-.518 1.157-1.158V8.574c0-.639-.518-1.157-1.157-1.157z"
      />
    </g>
    <defs>
      <clipPath id="clip0_537_14396">
        <path fill="#fff" d="M0 0h24v24H0z" />
      </clipPath>
    </defs>
  </svg>
)
const Memo = memo(SvgWarningIcon)
export default Memo
