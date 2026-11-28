import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgWarning = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={80}
    height={80}
    fill="none"
    viewBox="0 0 80 80"
    {...props}
  >
    <rect width={80} height={80} fill="#593838" rx={40} />
    <path
      fill="#F44"
      d="M40 21.565a3.42 3.42 0 0 1 2.964 1.71l16.633 28.81a3.423 3.423 0 0 1-2.964 5.135H23.367a3.424 3.424 0 0 1-2.964-5.134l16.635-28.81A3.42 3.42 0 0 1 40 21.563m0 26.742a2.151 2.151 0 1 0 0 4.302 2.151 2.151 0 0 0 0-4.302m-.215-16.147a1.935 1.935 0 0 0-1.935 1.935v9.246c0 1.068.867 1.934 1.935 1.934h.434a1.934 1.934 0 0 0 1.934-1.934v-9.246a1.934 1.934 0 0 0-1.934-1.935z"
    />
  </svg>
)
const Memo = memo(SvgWarning)
export default Memo
