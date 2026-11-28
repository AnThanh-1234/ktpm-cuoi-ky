import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgMinusOutline: FC<IProps> = ({ fillColor = '#D6D6D6', ...props }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M2.66602 7.9987C2.66602 7.63051 2.96449 7.33203 3.33268 7.33203H12.666C13.0342 7.33203 13.3327 7.63051 13.3327 7.9987C13.3327 8.36689 13.0342 8.66536 12.666 8.66536H3.33268C2.96449 8.66536 2.66602 8.36689 2.66602 7.9987Z"
      fill={fillColor}
    />
  </svg>
)
const Memo = memo(SvgMinusOutline)
export default Memo
