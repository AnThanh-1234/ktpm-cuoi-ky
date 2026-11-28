import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgCheck = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.width ?? 20}
    height={props.height ?? 20}
    fill="none"
    viewBox="0 0 20 20"
    {...props}
  >
    <path
      fill="#0BF"
      d="M17.764 1.791a.356.356 0 0 1 .554.44L9.016 16.48a.4.4 0 0 1-.046.057l-.041.041a.36.36 0 0 1-.251.104H8.67a.36.36 0 0 1-.254-.115L1.72 9.284a.355.355 0 0 1 .412-.561l6.13 2.87a.13.13 0 0 0 .152-.028z"
    />
  </svg>
)
const Memo = memo(SvgCheck)
export default Memo
