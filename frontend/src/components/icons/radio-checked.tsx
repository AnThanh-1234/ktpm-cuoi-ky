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
    <circle cx={5} cy={5} r={4} stroke="#00BBFF" strokeWidth={1} />
    <circle cx={5} cy={5} r={2.5} fill="#00BBFF" />
  </svg>
)
const Memo = memo(SvgRefresh)
export default Memo
