import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  opacity?: number
}
const SvgAwardOutline: FC<IProps> = ({ opacity = 1, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={14}
    height={14}
    fill="none"
    viewBox="0 0 14 14"
    {...props}
  >
    <path
      fill="#0BF"
      opacity={opacity}
      d="M9.917 13.42a.6.6 0 0 1-.216-.042l-2.71-1.084-2.69 1.084a.584.584 0 0 1-.8-.542V9.054a4.95 4.95 0 0 1-1.459-3.51A4.964 4.964 0 0 1 7 .586a4.964 4.964 0 0 1 4.959 4.958c0 1.37-.559 2.611-1.459 3.51v3.782a.584.584 0 0 1-.583.583m-5.25-3.501v2.055l1.944-.777a.893.893 0 0 1 .776-.001l1.947.778V9.92A4.9 4.9 0 0 1 7 10.503a4.9 4.9 0 0 1-2.333-.584M7 1.753A3.796 3.796 0 0 0 3.21 5.544 3.796 3.796 0 0 0 7 9.336a3.796 3.796 0 0 0 3.792-3.792A3.796 3.796 0 0 0 7 1.753"
    />
  </svg>
)
const Memo = memo(SvgAwardOutline)
export default Memo
