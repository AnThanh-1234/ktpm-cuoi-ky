import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgArrowsDownOutline = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={14}
    height={14}
    fill="none"
    viewBox="0 0 14 14"
    {...props}
  >
    <path
      fill="#0BF"
      d="M4.084 12.25h-.002a.58.58 0 0 1-.41-.17L1.337 9.745a.583.583 0 1 1 .825-.825L3.5 10.259V2.332a.584.584 0 0 1 1.167 0v7.926L6.005 8.92a.583.583 0 1 1 .825.825l-2.334 2.333a.58.58 0 0 1-.41.171zm5.833-2.917h-.002a.58.58 0 0 1-.41-.17L7.17 6.828a.583.583 0 1 1 .825-.825l1.338 1.338V2.333a.583.583 0 1 1 1.167 0v5.009l1.337-1.338a.583.583 0 1 1 .825.825L10.33 9.162a.58.58 0 0 1-.411.171z"
    />
  </svg>
)
const Memo = memo(SvgArrowsDownOutline)
export default Memo
