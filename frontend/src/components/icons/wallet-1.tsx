import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgWallet1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={17}
    height={17}
    fill="none"
    viewBox="0 0 17 17"
    {...props}
  >
    <path
      fill="#fff"
      fillRule="evenodd"
      d="M2.5 1.667a.833.833 0 1 0 0 1.666h11.667a2.5 2.5 0 0 1 2.5 2.5v8.334a2.5 2.5 0 0 1-2.5 2.5H2.5a2.5 2.5 0 0 1-2.5-2.5V2.5A2.5 2.5 0 0 1 2.5 0h10a.833.833 0 0 1 0 1.667zm-.833 3.19v9.31c0 .46.373.833.833.833h11.667c.46 0 .833-.373.833-.833V5.833A.833.833 0 0 0 14.167 5H2.5c-.292 0-.573-.05-.833-.142M10.833 10a1.25 1.25 0 1 1 2.5 0 1.25 1.25 0 0 1-2.5 0"
      clipRule="evenodd"
    />
  </svg>
)
const Memo = memo(SvgWallet1)
export default Memo
