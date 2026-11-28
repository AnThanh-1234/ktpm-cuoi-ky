import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgTwitch1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={45}
    height={45}
    fill="none"
    viewBox="0 0 45 45"
    {...props}
  >
    <rect width={45} height={45} fill="#6441A4" rx={22.5} />
    <path
      fill="#fff"
      fillRule="evenodd"
      d="m12.228 10-1.684 4.348v17.48l6.521-.089V35h2.815l3.185-3.172 4.87-.089 6.522-6.522V10zm20.055 14.13-4.348 4.348H22.5l-3.174 2.609-.087-2.609h-5.435V12.174h18.479zm-4.348-7.6v6.53H25.76v-6.53zm-5.435 0v6.53h-2.174v-6.53z"
      clipRule="evenodd"
    />
  </svg>
)
const Memo = memo(SvgTwitch1)
export default Memo
