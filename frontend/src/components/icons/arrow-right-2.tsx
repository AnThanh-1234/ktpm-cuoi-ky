import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IArrowRight2Props extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgArrowRight2: FC<IArrowRight2Props> = ({
  fillColor = '#0BF',
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={6}
    height={11}
    fill="none"
    viewBox="0 0 6 11"
    {...props}
  >
    <path
      fill={fillColor}
      d="M.854 10.44A.5.5 0 0 1 0 10.087V.5A.5.5 0 0 1 .854.147L5.646 4.94a.5.5 0 0 1 0 .707z"
    />
  </svg>
)
const Memo = memo(SvgArrowRight2)
export default Memo
