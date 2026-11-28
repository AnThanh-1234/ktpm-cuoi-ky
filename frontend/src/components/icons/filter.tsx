import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgFilter = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <path
      fill="#fff"
      d="M15.484 16.043A3 3 0 0 1 18.82 18H22a1 1 0 0 1 0 2h-3.18a3.001 3.001 0 0 1-5.829-1 3 3 0 0 1 2.493-2.957M10 18a1 1 0 0 1 0 2H2a1 1 0 0 1 0-2zm5.805.02a1 1 0 1 0 .39 1.96 1 1 0 0 0-.39-1.96M8 9a3 3 0 1 1-2.82 4H2a1 1 0 0 1 0-2h3.18A3 3 0 0 1 8 9m-.195 2.02a1 1 0 1 0 .39 1.96 1 1 0 0 0-.39-1.96M22 11a1 1 0 0 1 0 2h-8a1 1 0 0 1 0-2zm-3.148-8.771a3.001 3.001 0 1 1 2.297 5.545 3.001 3.001 0 0 1-2.297-5.545M14 4a1 1 0 0 1 0 2H2a1 1 0 0 1 0-2zm6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2"
    />
  </svg>
)
const Memo = memo(SvgFilter)
export default Memo
