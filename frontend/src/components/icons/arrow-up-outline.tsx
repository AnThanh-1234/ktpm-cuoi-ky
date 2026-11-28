import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgArrowUpOutline: FC<IProps> = ({ fillColor = '#0BF', ...props }) => (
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
      d="M7 11.67a.583.583 0 0 1-.584-.584V4.327L3.33 7.415a.583.583 0 1 1-.825-.825l4.083-4.083a.6.6 0 0 1 .411-.171h.004a.58.58 0 0 1 .41.17l4.084 4.084a.583.583 0 1 1-.825.825L7.583 4.327v6.759a.583.583 0 0 1-.583.583"
    />
  </svg>
)
const Memo = memo(SvgArrowUpOutline)
export default Memo
