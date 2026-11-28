import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
  opacity?: number
}
const SvgClose: FC<IProps> = ({
  fillColor = '#D6D6D6',
  opacity = 0.5,
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.width ?? 28}
    height={props.height ?? 28}
    fill={fillColor || 'none'}
    viewBox="0 0 28 28"
    {...props}
  >
    <path
      fill={fillColor}
      d="M24.106 2.8a1.094 1.094 0 0 1 .774 1.867l-9.333 9.332 9.333 9.333a1.094 1.094 0 0 1-1.547 1.548L14 15.547 4.667 24.88a1.1 1.1 0 0 1-.773.32 1.093 1.093 0 0 1-.774-1.868l9.332-9.333L3.12 4.667A1.095 1.095 0 0 1 4.668 3.12L14 12.452l9.333-9.332c.205-.205.483-.32.773-.32"
      opacity={opacity}
    />
  </svg>
)
const Memo = memo(SvgClose)
export default Memo
