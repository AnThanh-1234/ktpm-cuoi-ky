import type { SVGProps } from 'react'
import { memo, useId } from 'react'
const SvgUndo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="0.5" y="0.5" width="29" height="29" rx="14.5" stroke="white" />
      <path
        d="M15.1992 12.375C13.2117 12.375 11.4117 13.1175 10.0242 14.325L7.32422 11.625V18.375H14.0742L11.3592 15.66C12.4017 14.79 13.7292 14.25 15.1992 14.25C17.8542 14.25 20.1117 15.9825 20.8992 18.375L22.6767 17.79C21.6342 14.6475 18.6867 12.375 15.1992 12.375Z"
        fill="white"
      />
    </svg>
  )
}
const Memo = memo(SvgUndo)
export default Memo
