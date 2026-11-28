import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgFacebook1 = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={45}
    height={45}
    fill="none"
    viewBox="0 0 45 45"
    {...props}
  >
    <rect width={45} height={45} fill="#0866FF" rx={22.5} />
    <path
      fill="#fff"
      d="M36.003 22.546c0-7.46-6.044-13.503-13.503-13.503S8.997 15.087 8.997 22.546s4.359 11.644 10.24 13.103v-8.977h-2.786v-4.126h2.787v-1.777c0-4.597 2.08-6.725 6.59-6.725s2.332.168 2.932.335v3.743c-.319-.032-.87-.048-1.561-.048-2.215 0-3.068.837-3.068 3.019v1.458h4.413l-.756 4.127h-3.651v9.279c6.686-.81 11.866-6.503 11.866-13.406z"
    />
  </svg>
)
const Memo = memo(SvgFacebook1)
export default Memo
