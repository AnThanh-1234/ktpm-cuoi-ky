import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgChecked = (props: SVGProps<SVGSVGElement>) => (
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
      fill="#0BF"
      fillOpacity={0.2}
      stroke="#0BF"
      rx={1.5}
    />
    <path
      fill="#0BF"
      fillRule="evenodd"
      d="M10.375 4.159a.54.54 0 0 1 0 .766L5.633 9.75a.54.54 0 0 1-.766 0L2.159 7.04a.542.542 0 0 1 .766-.766L5.25 8.601l4.359-4.442a.54.54 0 0 1 .766 0"
      clipRule="evenodd"
    />
  </svg>
)
const Memo = memo(SvgChecked)
export default Memo
