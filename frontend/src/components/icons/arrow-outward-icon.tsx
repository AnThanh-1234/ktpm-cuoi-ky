import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const ArrowOutwardIcon: FC<IProps> = ({ fillColor = '#AEAEB2', ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={20}
    height={20}
    fill="none"
    viewBox="0 0 20 20"
    {...props}
  >
    <path
      fill={fillColor}
      d="M14.167 15a.833.833 0 0 1-.833-.833V7.845l-6.911 6.91a.832.832 0 1 1-1.179-1.178l6.911-6.91H5.834a.834.834 0 0 1 0-1.667h8.335a.82.82 0 0 1 .587.244.83.83 0 0 1 .244.587v8.336c0 .46-.372.833-.833.833"
    />
  </svg>
)

const Memo = memo(ArrowOutwardIcon)
export default Memo
