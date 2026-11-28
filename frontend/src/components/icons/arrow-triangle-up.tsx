import type { SVGProps } from 'react'
import { memo } from 'react'

const SvgArrowTriangleUp = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={10}
    height={5}
    viewBox="0 0 10 5"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M5 0L10 5H0L5 0Z" fill={props.fill || '#C4C4C4'} />
  </svg>
)

const Memo = memo(SvgArrowTriangleUp)
export default Memo
