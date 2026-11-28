import type { SVGProps } from 'react'
import { memo } from 'react'

interface IHourGlassProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}

const SvgHourGlass = ({ fillColor = '#fff', ...props }: IHourGlassProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={22}
    height={31}
    fill="none"
    viewBox="0 0 22 31"
    {...props}
  >
    <path
      fill={fillColor}
      d="M20.548 0c.52 0 .941.422.941.941v6.173a.94.94 0 0 1-.365.744l-7.93 6.138v2.032l8.17 6.138a.94.94 0 0 1 .375.752v6.258c0 .52-.421.941-.941.941H.94A.94.94 0 0 1 0 29.176v-6.258a.94.94 0 0 1 .376-.752l8.17-6.139v-2.03L.616 7.857a.94.94 0 0 1-.366-.744V.941C.25.421.672 0 1.191 0zM2.133 4.715v1.937l7.93 6.138c.23.178.366.453.366.744v2.964c0 .296-.14.575-.376.753l-8.17 6.138v4.846h17.973V23.39l-8.17-6.138a.94.94 0 0 1-.376-.753v-2.964c0-.291.135-.566.366-.744l7.93-6.138V4.715zM6.155 26.94H4.021v-2.117h2.134zm2.89 0H6.912v-2.117h2.135zm2.892 0H9.802v-2.117h2.135zm2.89 0h-2.135v-2.117h2.135zm2.89 0h-2.134v-2.117h2.135zm-8.671-2.963H6.91V21.86h2.135zm2.89 0H9.803V21.86h2.135zm2.891 0h-2.135V21.86h2.135zm-2.89-2.963H9.802v-2.117h2.135zM2.133 1.882v.951h17.473v-.951z"
    />
  </svg>
)
const Memo = memo(SvgHourGlass)
export default Memo
