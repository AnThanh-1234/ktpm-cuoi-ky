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
    width="6"
    height="11"
    viewBox="0 0 6 11"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M4.93942 10.4404C5.2544 10.7554 5.79297 10.5323 5.79297 10.0868V0.501052C5.79297 0.0555993 5.2544 -0.167484 4.93942 0.147499L0.146522 4.94039C-0.0487399 5.13565 -0.0487399 5.45224 0.146522 5.6475L4.93942 10.4404Z"
      fill={fillColor}
    />
  </svg>
)
const Memo = memo(SvgArrowRight2)
export default Memo
