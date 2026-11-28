import type { SVGProps } from 'react'
import { memo } from 'react'

const ZoomInIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={18}
    height={18}
    fill="none"
    viewBox="0 0 18 18"
    {...props}
  >
    <path
      fill="#D6D6D6"
      d="m15.529 16.67-5.134-5.135a4.97 4.97 0 0 1-3.097 1.06q-2.221 0-3.76-1.538T2 7.297t1.538-3.759T7.298 2t3.759 1.538 1.538 3.76a4.97 4.97 0 0 1-1.06 3.097l5.135 5.134zm-8.231-5.705q1.527 0 2.597-1.07t1.07-2.597q0-1.53-1.07-2.598-1.07-1.07-2.597-1.07-1.53 0-2.598 1.07-1.07 1.07-1.07 2.598T4.7 9.895t2.598 1.07m-.816-1.223v-1.63h-1.63v-1.63h1.63v-1.63h1.63v1.63h1.63v1.63h-1.63v1.63z"
    />
  </svg>
)

export default memo(ZoomInIcon)
