import type { SVGProps, FC } from 'react'
import { memo } from 'react'
interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
  opacity?: number
}
const SvgPlayCircleOutline: FC<IProps> = ({
  opacity = 1,
  fillColor = '#0BF',
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={14}
    height={14}
    fill="none"
    viewBox="0 0 14 14"
    {...props}
  >
    <path
      fill={fillColor}
      opacity={opacity}
      d="M7 13.42A6.424 6.424 0 0 1 .583 7.002 6.424 6.424 0 0 1 7 .586a6.424 6.424 0 0 1 6.416 6.417A6.424 6.424 0 0 1 7 13.419M7 1.752a5.256 5.256 0 0 0-5.25 5.25A5.256 5.256 0 0 0 7 12.253a5.256 5.256 0 0 0 5.25-5.25A5.256 5.256 0 0 0 7 1.753"
    />
    <path
      fill={fillColor}
      opacity={opacity}
      d="M5.828 9.963 5.77 9.96a.87.87 0 0 1-.639-.35c-.174-.231-.174-.487-.174-.843V5.227c0-.355 0-.611.174-.845a.88.88 0 0 1 .64-.349c.283-.02.506.119.804.31l2.754 1.77c.264.17.455.293.561.541a.88.88 0 0 1 0 .684c-.106.25-.297.373-.561.542L6.576 9.65c-.28.18-.486.313-.748.313m.297-4.522v3.113l2.42-1.557z"
    />
  </svg>
)
const Memo = memo(SvgPlayCircleOutline)
export default Memo
