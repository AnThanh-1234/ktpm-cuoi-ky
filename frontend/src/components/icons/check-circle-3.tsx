import type { SVGProps } from 'react'
import { memo } from 'react'
const SvgCheck = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#clip0_12539_49087)">
      <path
        d="M16 0C7.17725 0 0 7.17725 0 16C0 24.8228 7.17725 32 16 32C24.8228 32 32 24.8228 32 16C32 7.17725 24.8228 0 16 0Z"
        fill="#2196F3"
      />
      <path
        d="M24.1094 12.6045L15.4426 21.271C15.1826 21.531 14.8413 21.6619 14.5 21.6619C14.1587 21.6619 13.8174 21.531 13.5574 21.271L9.22412 16.9377C8.70264 16.4165 8.70264 15.5737 9.22412 15.0525C9.74536 14.531 10.5879 14.531 11.1094 15.0525L14.5 18.4431L22.2241 10.7192C22.7454 10.1978 23.5879 10.1978 24.1094 10.7192C24.6306 11.2405 24.6306 12.083 24.1094 12.6045Z"
        fill="#FAFAFA"
      />
    </g>
    <defs>
      <clipPath id="clip0_12539_49087">
        <rect width="32" height="32" fill="white" />
      </clipPath>
    </defs>
  </svg>
)
const Memo = memo(SvgCheck)
export default Memo
