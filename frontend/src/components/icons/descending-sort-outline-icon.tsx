import type { SVGProps } from 'react'
import { memo } from 'react'

const DescendingSortOutlineIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={16}
    height={16}
    fill="none"
    viewBox="0 0 16 16"
    {...props}
  >
    <path
      fill="#d6d6d6"
      fillRule="evenodd"
      d="M1.332 3.999c0-.368.299-.667.667-.667h12a.667.667 0 1 1 0 1.333h-12A.667.667 0 0 1 1.332 4m2 4c0-.368.299-.667.667-.667h8a.667.667 0 1 1 0 1.333h-8A.667.667 0 0 1 3.332 8m2 4c0-.369.299-.667.667-.667h4a.667.667 0 0 1 0 1.333h-4A.667.667 0 0 1 5.332 12"
      clipRule="evenodd"
    />
  </svg>
)

const Memo = memo(DescendingSortOutlineIcon)
export default Memo
