import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgRefresh = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width={10}
    height={10}
    viewBox="0 0 10 10"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <circle cx={5} cy={5} r={4} stroke="#A0A0A0" />
  </svg>
)
const Memo = memo(SvgRefresh)
export default Memo
