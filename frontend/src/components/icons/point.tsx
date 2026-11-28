import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgPoint = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.width ?? 28}
    height={props.height ?? 28}
    fill="none"
    viewBox="0 0 28 28"
    {...props}
  >
    <path
      fill={props.fill ?? '#0BF'}
      d="M14 2.332a11.669 11.669 0 0 1 9.7 18.149A11.666 11.666 0 1 1 14 2.331m0 4.667a1.17 1.17 0 0 0-1.061.724l-1.529 3.243-3.395.524a1.169 1.169 0 0 0-.665 1.972l2.497 2.52-.595 3.617a1.17 1.17 0 0 0 .479 1.167c.198.138.434.211.675.21.197 0 .391-.052.56-.152L14 19.155l3.01 1.693a1.17 1.17 0 0 0 1.237-.059 1.17 1.17 0 0 0 .478-1.167l-.583-3.616 2.485-2.544a1.166 1.166 0 0 0-.077-1.712 1.17 1.17 0 0 0-.576-.26l-3.396-.524-1.516-3.302A1.17 1.17 0 0 0 14 7"
    />
  </svg>
)
const Memo = memo(SvgPoint)
export default Memo
