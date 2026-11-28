import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgShield = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="25"
    height="25"
    viewBox="0 0 25 25"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M8.75 12.57L11.25 15.07L16.25 10.07M23.2725 5.05C19.3201 5.25989 15.4459 3.89327 12.5 1.25C9.55409 3.89327 5.67988 5.25989 1.7275 5.05C1.40942 6.28139 1.24897 7.54819 1.25 8.82C1.25 15.8087 6.03 21.6825 12.5 23.3475C18.97 21.6825 23.75 15.81 23.75 8.82C23.75 7.5175 23.5838 6.255 23.2725 5.05Z"
      stroke="white"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)
const Memo = memo(SvgShield)
export default Memo
