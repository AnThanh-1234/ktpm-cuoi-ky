import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgFacebookShare = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={32}
    height={32}
    fill="none"
    viewBox="0 0 32 32"
    {...props}
  >
    <path
      fill="#fff"
      d="M18.478 32V17.404h4.897l.735-5.69h-5.632V8.083c0-1.646.455-2.769 2.82-2.769l3.01-.001V.222C23.788.156 22 0 19.92 0c-4.343 0-7.317 2.651-7.317 7.519v4.195H7.691v5.69h4.912V32z"
    />
  </svg>
)
const Memo = memo(SvgFacebookShare)
export default Memo
