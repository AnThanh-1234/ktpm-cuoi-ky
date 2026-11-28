import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgUncheck = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={15}
    height={15}
    fill="none"
    viewBox="0 0 15 15"
    {...props}
  >
    <rect
      width={12}
      height={12}
      x={0.5}
      y={0.5}
      fill="#fff"
      fillOpacity={0.2}
      stroke="#fff"
      rx={1.5}
    />
  </svg>
)
const Memo = memo(SvgUncheck)
export default Memo
