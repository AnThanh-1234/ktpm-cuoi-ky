import type { SVGProps } from 'react'
import { memo } from 'react'

const SvgArrowTriangleDown = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={props.width || 10}
    height={props.height || 5}
    viewBox="0 0 10 5"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M5 5L0 0H10L5 5Z" fill={props.fill || '#C4C4C4'} />
  </svg>
)

const Memo = memo(SvgArrowTriangleDown)
export default Memo
