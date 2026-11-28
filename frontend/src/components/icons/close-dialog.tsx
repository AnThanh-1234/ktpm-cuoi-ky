import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgClose: FC<IProps> = ({ fillColor = '#4D4D4D', ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="26"
    height="26"
    viewBox="0 0 26 26"
    fill="none"
    {...props}
  >
    <path
      d="M8.844 18.9227L7.22217 17.3009L11.3926 13.1305L7.22217 8.98902L8.844 7.36719L13.0144 11.5376L17.1559 7.36719L18.7777 8.98902L14.6073 13.1305L18.7777 17.3009L17.1559 18.9227L13.0144 14.7523L8.844 18.9227Z"
      fill={fillColor}
    />
  </svg>
)
const Memo = memo(SvgClose)
export default Memo
