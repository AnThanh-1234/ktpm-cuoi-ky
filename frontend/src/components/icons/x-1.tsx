import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgX1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={35}
    height={35}
    fill="none"
    viewBox="0 0 35 35"
    {...props}
  >
    <path
      fill="#fff"
      d="m17.647 16.246-3.921-5.596H11.64l4.848 6.94.614.87 4.151 5.941h2.092l-5.092-7.278z"
    />
    <path
      fill="#fff"
      d="M17.5 0C7.835 0 0 7.835 0 17.5S7.835 35 17.5 35 35 27.165 35 17.5 27.165 0 17.5 0m3.115 25.38-4.202-6.115-5.264 6.115H9.786l6.019-6.997-6.019-8.757h4.593l3.978 5.795 4.983-5.795h1.362l-5.737 6.672 6.242 9.082z"
    />
  </svg>
)
const Memo = memo(SvgX1)
export default Memo
