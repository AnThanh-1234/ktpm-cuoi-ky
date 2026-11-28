import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const DotVerticalIcon: FC<IProps> = ({ fillColor = '#8E8E93', ...props }) => (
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
      fillRule="evenodd"
      d="M8.334 4.167a1.667 1.667 0 1 1 3.333 0 1.667 1.667 0 0 1-3.333 0m0 5.833a1.667 1.667 0 1 1 3.333 0 1.667 1.667 0 0 1-3.333 0m0 5.833a1.667 1.667 0 1 1 3.333 0 1.667 1.667 0 0 1-3.333 0"
      clipRule="evenodd"
    />
  </svg>
)

const Memo = memo(DotVerticalIcon)
export default Memo
