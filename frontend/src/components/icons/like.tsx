import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgLike = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={12}
    height={12}
    fill="none"
    viewBox="0 0 12 12"
    {...props}
  >
    <path
      fill="#D6D6D6"
      d="m10.493 6.33-.536 2.859c-.078.416-.24.777-.467 1.044a1.33 1.33 0 0 1-1.037.496h-3.64a1.4 1.4 0 0 1-.338-.04v-6.04c.976-1.034 1.91-2.35 2.306-3.311a.34.34 0 0 1 .313-.21c.601 0 1.056.252 1.28.707.2.404.207.946.02 1.569a5.3 5.3 0 0 1-.59 1.261H8.99c.449 0 .91.221 1.206.577.264.318.37.704.297 1.088M3.001 4.475h-.905a.98.98 0 0 0-.978.977v4.3c0 .538.439.977.978.977H3c.33 0 .622-.164.799-.415V4.89A.98.98 0 0 0 3 4.475"
    />
  </svg>
)
const Memo = memo(SvgLike)
export default Memo
