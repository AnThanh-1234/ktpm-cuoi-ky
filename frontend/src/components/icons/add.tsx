import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgAdd: FC<IProps> = ({ fillColor = '#0BF', ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={27}
    height={27}
    fill="none"
    viewBox="0 0 27 27"
    {...props}
  >
    <path
      fill={fillColor}
      d="M13.333 2.666a1.043 1.043 0 0 1 1.042 1.041v8.584h8.583a1.043 1.043 0 0 1 .737 1.778 1.04 1.04 0 0 1-.737.305h-8.583v8.583a1.043 1.043 0 1 1-2.083 0v-8.583H3.708a1.042 1.042 0 1 1 0-2.083h8.584V3.707a1.04 1.04 0 0 1 1.041-1.041"
    />
  </svg>
)
const Memo = memo(SvgAdd)
export default Memo
