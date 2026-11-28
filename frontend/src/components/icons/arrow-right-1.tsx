import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgArrowRight1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    fill="none"
    viewBox="0 0 16 16"
    {...props}
  >
    <path
      fill="#fff"
      d="M8 13.335a.666.666 0 0 1-.471-1.138l3.528-3.529H3.333a.667.667 0 0 1 0-1.333h7.724L7.53 3.806a.666.666 0 1 1 .942-.943l4.667 4.667a.66.66 0 0 1 .195.47v.003a.66.66 0 0 1-.195.47l-4.667 4.666c-.13.13-.3.196-.47.196"
    />
  </svg>
)
const Memo = memo(SvgArrowRight1)
export default Memo
