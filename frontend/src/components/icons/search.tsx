import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgSearch = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={props.width ?? 20}
    height={props.height ?? 20}
    fill="none"
    viewBox="0 0 20 20"
    {...props}
  >
    <path
      fill="#D4D4D4"
      d="m16.88 18.148-5.703-5.704a5.517 5.517 0 0 1-3.44 1.177q-2.468 0-4.176-1.709-1.71-1.708-1.71-4.176 0-2.466 1.71-4.176 1.708-1.708 4.176-1.708 2.466 0 4.176 1.708 1.708 1.71 1.708 4.176a5.52 5.52 0 0 1-1.177 3.44l5.704 5.704zM7.738 11.81q1.697 0 2.885-1.188 1.19-1.188 1.189-2.886 0-1.697-1.189-2.885-1.188-1.19-2.885-1.189-1.698 0-2.886 1.189-1.188 1.188-1.188 2.885 0 1.698 1.188 2.886t2.886 1.188"
    />
  </svg>
)
const Memo = memo(SvgSearch)
export default Memo
