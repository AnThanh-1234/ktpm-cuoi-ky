import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IHistoryIconProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgHistory: FC<IHistoryIconProps> = ({
  fillColor = '#404040',
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.width ?? 32}
    height={props.height ?? 32}
    fill="none"
    viewBox="0 0 32 32"
    {...props}
  >
    <path
      fill={fillColor}
      d="M16.904 2.732a12.84 12.84 0 0 1 12.764 12.883 12.742 12.742 0 0 1-23.212 7.403 1.172 1.172 0 1 1 1.92-1.34 10.42 10.42 0 0 0 8.528 4.476 10.435 10.435 0 0 0 10.363-11.54 10.434 10.434 0 0 0-20.505-1.388L8.52 12.04a1.172 1.172 0 0 1 1.835.728 1.17 1.17 0 0 1-.53 1.214L5.96 16.587a1.2 1.2 0 0 1-.885.17 1.27 1.27 0 0 1-.742-.498l-2.577-3.905a1.172 1.172 0 1 1 1.954-1.288l.857 1.296a12.8 12.8 0 0 1 12.337-9.63m-.119 5.797a1.173 1.173 0 0 1 1.171 1.172v5.433l3.177 3.206a1.173 1.173 0 0 1-.007 1.656 1.187 1.187 0 0 1-1.656-.008l-3.513-3.545a1.22 1.22 0 0 1-.344-.828V9.701a1.17 1.17 0 0 1 1.172-1.172"
    />
  </svg>
)
const Memo = memo(SvgHistory)
export default Memo
