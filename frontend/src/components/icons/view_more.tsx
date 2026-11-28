import type { SVGProps, FC } from 'react'
import { memo } from 'react'
interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgViewMore: FC<IProps> = ({ fillColor = '#fff', ...props }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M3.67085 3.08687C3.89866 2.85906 4.26801 2.85906 4.49581 3.08687L7 5.59106L9.50419 3.08687C9.73199 2.85906 10.1013 2.85906 10.3291 3.08687C10.557 3.31468 10.557 3.68402 10.3291 3.91183L7.41248 6.82849C7.18467 7.0563 6.81533 7.0563 6.58752 6.82849L3.67085 3.91183C3.44305 3.68402 3.44305 3.31468 3.67085 3.08687ZM3.67085 7.1702C3.89866 6.9424 4.26801 6.9424 4.49581 7.1702L7 9.67439L9.50419 7.1702C9.73199 6.9424 10.1013 6.9424 10.3291 7.1702C10.557 7.39801 10.557 7.76736 10.3291 7.99516L7.41248 10.9118C7.18467 11.1396 6.81533 11.1396 6.58752 10.9118L3.67085 7.99516C3.44305 7.76736 3.44305 7.39801 3.67085 7.1702Z"
      fill={fillColor}
    />
  </svg>
)
const Memo = memo(SvgViewMore)
export default Memo
