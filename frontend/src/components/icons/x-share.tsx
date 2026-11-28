import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgXShare = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={32}
    height={32}
    fill="none"
    viewBox="0 0 32 32"
    {...props}
  >
    <g clipPath="url(#clip0_3430_21752)">
      <path
        fill="#fff"
        d="M18.98 13.55 30.636 0h-2.762L17.753 11.765 9.669 0H.345l12.224 17.79L.345 32h2.762l10.689-12.424L22.333 32h9.324L18.979 13.55m-3.784 4.398-1.239-1.772L4.102 2.08h4.243L16.3 13.456l1.238 1.771 10.338 14.788h-4.243z"
      />
    </g>
    <defs>
      <clipPath id="clip0_3430_21752">
        <path fill="#fff" d="M0 0h32v32H0z" />
      </clipPath>
    </defs>
  </svg>
)
const Memo = memo(SvgXShare)
export default Memo
