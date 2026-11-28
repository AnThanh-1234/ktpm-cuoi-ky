import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgShare: FC<IProps> = ({ fillColor = '#0BF', ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={27}
    height={27}
    fill="none"
    viewBox="0 0 27 27"
    {...props}
  >
    <path
      fill={fillColor}
      d="M14.023 3.684a.83.83 0 0 1 .893.133l9.135 8.056a1.945 1.945 0 0 1 0 2.917l-9.135 8.056a.833.833 0 0 1-1.384-.625v-4.166c-2.164.007-4.015.066-5.695.547-1.789.513-3.413 1.516-4.948 3.563a.833.833 0 0 1-1.5-.5c0-5.132 1.699-8.438 4.24-10.442 2.328-1.835 5.248-2.489 7.903-2.597V4.442c0-.327.192-.624.49-.758m1.175 5.537c0 .581-.468 1.05-1.045 1.056-2.624.03-5.393.6-7.49 2.255-1.698 1.339-3.046 3.457-3.469 6.808A10.2 10.2 0 0 1 7.378 17c2.1-.602 4.378-.613 6.764-.613.579 0 1.056.468 1.056 1.054v2.933l7.75-6.835a.278.278 0 0 0 0-.417l-7.75-6.834z"
    />
  </svg>
)
const Memo = memo(SvgShare)
export default Memo
