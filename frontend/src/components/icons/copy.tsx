import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgCopy = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.width ?? 20}
    height={props.height ?? 20}
    fill="none"
    viewBox="0 0 20 20"
    {...props}
  >
    <path
      fill={props.fill ?? '#fff'}
      d="M16.192 5.687c1.047 0 1.9.85 1.9 1.898v8.607c0 1.047-.852 1.9-1.9 1.9H7.585a1.9 1.9 0 0 1-1.898-1.9V7.585a1.9 1.9 0 0 1 1.898-1.898zM7.585 6.952a.633.633 0 0 0-.633.633v8.607c0 .35.284.633.633.633h8.607a.633.633 0 0 0 .633-.633V7.585a.633.633 0 0 0-.633-.633zm4.81-5.063a1.9 1.9 0 0 1 1.899 1.898v.602h-1.266v-.602a.634.634 0 0 0-.633-.633H3.787a.634.634 0 0 0-.633.633v8.609c0 .348.284.632.633.632h.633v1.266h-.633a1.9 1.9 0 0 1-1.898-1.899V3.787A1.9 1.9 0 0 1 3.787 1.89z"
    />
  </svg>
)
const Memo = memo(SvgCopy)
export default Memo
