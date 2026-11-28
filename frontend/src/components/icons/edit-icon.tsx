import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgEditIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <path
      fill="#fff"
      d="M19.02 19.75a.95.95 0 0 1 .941.922c0 .556-.46.92-1.017.92H4.859a.92.92 0 0 1-.921-.92c0-.556.364-.922.92-.922zM13.59 3.363c1.286-1.285 3.512-1.285 4.798 0l.71.748c1.286 1.286 1.286 3.493 0 4.779l-8.367 8.366a2.2 2.2 0 0 1-1.017.556l-3.454.69c-.173.04-.211.059-.403.059a2 2 0 0 1-1.362-.556c-.461-.46-.653-1.095-.557-1.747l.73-3.492c.095-.365.287-.748.556-1.017zm3.397 1.381c-.538-.556-1.554-.556-2.11 0L6.508 13.13l-.69 3.531 3.55-.595 8.347-8.385c.653-.634.653-1.555 0-2.207z"
    />
  </svg>
)
const Memo = memo(SvgEditIcon)
export default Memo
