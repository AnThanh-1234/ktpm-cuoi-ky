import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgTopUp: FC<IProps> = ({ fillColor = '#D6D6D6', ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={32}
    height={32}
    fill="none"
    viewBox="0 0 32 32"
    {...props}
  >
    <path
      fill={fillColor}
      d="M24.006 22.667h-2.668V12.552L9.864 24.028l-1.886-1.885 11.475-11.476H9.338V8h14.668z"
    />
  </svg>
)
const Memo = memo(SvgTopUp)
export default Memo
