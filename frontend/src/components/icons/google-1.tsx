import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgGoogle1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={45}
    height={45}
    fill="none"
    viewBox="0 0 45 45"
    {...props}
  >
    <rect width={45} height={45} fill="#fff" rx={22.5} />
    <path
      fill="#4285F4"
      d="M34.75 22.688c0-.875 0-1.75-.25-2.5H22.75v4.875h6.75a5.52 5.52 0 0 1-2.5 3.75v3.125h4c2.375-2.125 3.75-5.375 3.75-9.125z"
    />
    <path
      fill="#34A853"
      d="M22.75 34.938c3.375 0 6.25-1.126 8.25-3l-4-3.125c-1.125.75-2.5 1.25-4.25 1.25-3.25 0-6-2.25-7-5.125h-4.125v3.25c2 4.125 6.25 6.875 11.125 6.875z"
    />
    <path
      fill="#FBBC04"
      d="M15.75 24.813c-.25-.75-.375-1.5-.375-2.375s.125-1.625.375-2.375v-3.25h-4.125c-.875 1.75-1.375 3.625-1.375 5.625s.5 3.875 1.375 5.625z"
    />
    <path
      fill="#E94235"
      d="M22.75 14.938c1.875 0 3.5.624 4.75 1.874l3.625-3.625c-2.125-2-5-3.25-8.375-3.25-4.875 0-9.125 2.75-11.125 6.876l4.125 3.25c1-3 3.75-5.125 7-5.125"
    />
  </svg>
)
const Memo = memo(SvgGoogle1)
export default Memo
