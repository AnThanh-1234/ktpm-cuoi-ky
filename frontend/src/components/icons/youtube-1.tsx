import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgYoutube1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 100 80"
    {...props}
  >
    <path
      fill="red"
      d="M96.77 19.95a12.33 12.33 0 0 0-8.75-8.75C80.45 9.17 50 9.17 50 9.17s-30.45 0-38.02 2.03a12.33 12.33 0 0 0-8.75 8.75c-2.06 7.67-2.06 23.67-2.06 23.67s0 16 2.06 23.67c1.13 4.27 4.48 7.62 8.75 8.75C19.55 78.07 50 78.07 50 78.07s30.45 0 38.02-2.03c4.27-1.13 7.62-4.48 8.75-8.75 2.06-7.67 2.06-23.67 2.06-23.67s0-16-2.06-23.67"
    />
    <path fill="#FFF" d="m39.33 56.62 26-13-26-13z" />
  </svg>
)
const Memo = memo(SvgYoutube1)
export default Memo
