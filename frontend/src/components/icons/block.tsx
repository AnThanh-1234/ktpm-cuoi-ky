import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgBlock = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={100}
    height={100}
    fill="none"
    viewBox="0 0 100 100"
    {...props}
  >
    <path
      fill="#8E8E93"
      d="M50 3.125C24.152 3.125 3.125 24.152 3.125 50S24.152 96.875 50 96.875 96.875 75.848 96.875 50 75.848 3.125 50 3.125M11.216 50c0-21.386 17.398-38.784 38.784-38.784 8.835 0 17.16 2.895 24.069 8.34l-54.482 54.52C14.11 67.162 11.216 58.836 11.216 50M50 88.784c-8.835 0-17.16-2.895-24.069-8.34l54.5-54.498c5.464 6.912 8.353 15.228 8.353 24.054 0 21.386-17.398 38.784-38.784 38.784"
    />
  </svg>
)
const Memo = memo(SvgBlock)
export default Memo
