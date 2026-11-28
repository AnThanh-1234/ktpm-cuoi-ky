import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgFacebook2 = (props: SVGProps<SVGSVGElement>) => (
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
      d="M35 17.5C35 7.835 27.165 0 17.5 0S0 7.835 0 17.5c0 8.207 5.65 15.093 13.273 16.985V22.848H9.664V17.5h3.609v-2.304c0-5.957 2.696-8.717 8.543-8.717 1.11 0 3.022.217 3.805.434v4.848c-.413-.044-1.13-.065-2.022-.065-2.87 0-3.978 1.087-3.978 3.913V17.5h5.716l-.982 5.348h-4.734v12.024c8.665-1.047 15.38-8.425 15.38-17.372"
    />
  </svg>
)
const Memo = memo(SvgFacebook2)
export default Memo
