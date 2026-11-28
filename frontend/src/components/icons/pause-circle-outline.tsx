import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IPauseCircleOutlineProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgPauseCircleOutline: FC<IPauseCircleOutlineProps> = ({
  fillColor = '#fff',
  ...props
}) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M12 23C5.935 23 1 18.065 1 12C1 5.935 5.935 1 12 1C18.065 1 23 5.935 23 12C23 18.065 18.065 23 12 23ZM12 3C7.038 3 3 7.038 3 12C3 16.963 7.038 21 12 21C16.963 21 21 16.963 21 12C21 7.038 16.963 3 12 3ZM14.5 16C13.947 16 13.5 15.553 13.5 15V9C13.5 8.448 13.947 8 14.5 8C15.053 8 15.5 8.448 15.5 9V15C15.5 15.553 15.053 16 14.5 16ZM9.5 16C8.948 16 8.5 15.553 8.5 15V9C8.5 8.448 8.948 8 9.5 8C10.052 8 10.5 8.448 10.5 9V15C10.5 15.553 10.052 16 9.5 16Z"
      fill={fillColor}
    />
  </svg>
)
const Memo = memo(SvgPauseCircleOutline)
export default Memo
