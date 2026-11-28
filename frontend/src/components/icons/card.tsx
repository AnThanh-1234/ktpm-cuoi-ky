import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgCard = (props: SVGProps<SVGSVGElement>) => (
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
      d="M20.437 4.574A2.365 2.365 0 0 1 22.8 6.937V17.06a2.365 2.365 0 0 1-2.363 2.363H3.562A2.365 2.365 0 0 1 1.2 17.06V6.937a2.365 2.365 0 0 1 2.362-2.363zM2.55 9.637v7.424c0 .559.454 1.013 1.012 1.013h16.875c.558 0 1.013-.454 1.013-1.013V9.638zm3.375 4.387c.372 0 .675.303.675.675v.675a.676.676 0 0 1-.675.675H5.25a.675.675 0 0 1-.675-.675v-.675c0-.373.302-.675.675-.675zm-2.363-8.1c-.558 0-1.012.454-1.012 1.013v1.35h18.9v-1.35c0-.559-.454-1.013-1.013-1.013z"
    />
  </svg>
)
const Memo = memo(SvgCard)
export default Memo
