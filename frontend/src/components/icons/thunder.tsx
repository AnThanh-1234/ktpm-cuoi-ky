import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgThunder = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="30"
    height="30"
    viewBox="0 0 30 30"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M16.25 12.5V3.75L5 17.5H13.75V26.25L25 12.5H16.25Z"
      stroke="white"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)
const Memo = memo(SvgThunder)
export default Memo
