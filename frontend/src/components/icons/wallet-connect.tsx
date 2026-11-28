import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgWalletConnect = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={27}
    height={27}
    fill="none"
    viewBox="0 0 27 27"
    {...props}
  >
    <path
      fill="#0BF"
      d="M23.038 12.29a.51.51 0 0 1 .712 0l1.435 1.403a.48.48 0 0 1 0 .694l-6.467 6.33a.504.504 0 0 1-.705 0l-4.586-4.492a.13.13 0 0 0-.18 0L8.66 20.718a.504.504 0 0 1-.705 0l-6.468-6.331a.48.48 0 0 1 0-.694l1.436-1.404a.505.505 0 0 1 .706 0l4.586 4.493c.05.05.13.05.18 0l4.585-4.493a.504.504 0 0 1 .705 0l4.586 4.493c.05.05.13.05.18 0zM6.254 9.026c3.911-3.83 10.254-3.83 14.166 0l.47.458a.48.48 0 0 1 0 .694l-1.609 1.578a.26.26 0 0 1-.352 0l-.65-.638c-2.73-2.673-7.154-2.673-9.884 0l-.693.68a.26.26 0 0 1-.353 0l-1.616-1.572a.48.48 0 0 1 0-.692z"
    />
  </svg>
)
const Memo = memo(SvgWalletConnect)
export default Memo
