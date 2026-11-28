import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgCrown = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={32}
    height={23}
    fill="none"
    viewBox="0 0 32 23"
    {...props}
  >
    <path
      fill="#fff"
      d="M16 0c.363 0 .707.157.945.43l6.418 7.401 6.84-3.33a1.25 1.25 0 0 1 1.743 1.487l-4.75 15.625A1.25 1.25 0 0 1 26 22.5H6a1.25 1.25 0 0 1-1.196-.887L.054 5.988a1.25 1.25 0 0 1 1.743-1.487l6.84 3.33 6.419-7.4A1.25 1.25 0 0 1 16 0M9.898 10.194a1.25 1.25 0 0 1-1.492.305L3.28 8.003 6.927 20h18.147L28.72 8.003l-5.127 2.496a1.25 1.25 0 0 1-1.491-.305L16 3.158z"
    />
  </svg>
)
const Memo = memo(SvgCrown)
export default Memo
