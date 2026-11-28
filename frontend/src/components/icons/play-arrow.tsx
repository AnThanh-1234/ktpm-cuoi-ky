import type { SVGProps } from 'react'
import { memo } from 'react'

const SvgView = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="6"
    height="12"
    viewBox="0 0 6 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M5.14645 0.853554C5.46143 0.538571 6 0.761655 6 1.20711V10.7929C6 11.2383 5.46143 11.4614 5.14645 11.1464L0.353554 6.35355C0.158292 6.15829 0.158292 5.84171 0.353554 5.64645L5.14645 0.853554Z"
      fill={props.fill || '#D6D6D6'}
    />
  </svg>
)

const Memo = memo(SvgView)
export default Memo
