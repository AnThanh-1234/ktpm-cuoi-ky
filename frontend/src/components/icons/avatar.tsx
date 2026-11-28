import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgAvatar = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={113}
    height={102}
    fill="none"
    viewBox="0 0 113 102"
    {...props}
  >
    <path
      fill="#4F378A"
      fillRule="evenodd"
      d="M79.866 23.85c0 13.172-10.678 23.85-23.85 23.85s-23.85-10.678-23.85-23.85S42.844 0 56.016 0s23.85 10.678 23.85 23.85m-7.95 0c0 8.781-7.119 15.9-15.9 15.9s-15.9-7.119-15.9-15.9 7.118-15.9 15.9-15.9 15.9 7.119 15.9 15.9"
      clipRule="evenodd"
    />
    <path
      fill="#4F378A"
      d="M56.016 59.625C30.28 59.625 8.353 74.843 0 96.163a80 80 0 0 0 6.42 5.724c6.22-19.574 25.733-34.312 49.596-34.312s43.375 14.738 49.595 34.312a80 80 0 0 0 6.421-5.724c-8.353-21.32-30.28-36.538-56.016-36.538"
    />
  </svg>
)
const Memo = memo(SvgAvatar)
export default Memo
