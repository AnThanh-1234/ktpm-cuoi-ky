import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IHistoryIconProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgPlay: FC<IHistoryIconProps> = ({ fillColor = '#0BF', ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={44}
    height={44}
    fill="none"
    viewBox="0 0 44 44"
    {...props}
  >
    <rect width={44} height={44} fill={fillColor} rx={22} />
    <g clipPath="url(#clip0_1546_33704)">
      <path
        fill="#000"
        d="M15.83 16.914c0-2.284 2.472-3.713 4.448-2.57l4.778 2.758 4.777 2.76c1.98 1.14 1.98 3.998 0 5.138l-9.555 5.518c-1.976 1.137-4.449-.29-4.449-2.574z"
      />
    </g>
    <defs>
      <clipPath id="clip0_1546_33704">
        <path fill="#fff" d="M13 13h18.857v18.857H13z" />
      </clipPath>
    </defs>
  </svg>
)
const Memo = memo(SvgPlay)
export default Memo
