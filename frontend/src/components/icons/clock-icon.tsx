import type { SVGProps } from 'react'
import { memo } from 'react'
const ClockIconSVG = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={props.width ?? 24}
    height={props.height ?? 24}
    viewBox="0 0 24 24"
    fill="none"
    stroke={props.fill ?? '#FFF'}
    strokeWidth="2"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
)
const Memo = memo(ClockIconSVG)
export default Memo
