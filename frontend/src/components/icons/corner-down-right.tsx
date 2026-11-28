import type { SVGProps, FC } from 'react'
import { memo } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgCornerDown: FC<IProps> = ({ fillColor = '#FFF', ...props }) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M15 21C14.744 21 14.488 20.902 14.293 20.707C13.902 20.316 13.902 19.684 14.293 19.293L17.586 16H13.6C10.084 16 8.32 16 6.822 15.236C5.496 14.561 4.438 13.504 3.763 12.178C3 10.681 3 8.916 3 5.4V4C3 3.448 3.448 3 4 3C4.552 3 5 3.448 5 4V5.4C5 8.596 5 10.201 5.545 11.271C6.027 12.217 6.783 12.973 7.73 13.456C8.8 14 10.404 14 13.6 14H17.586L14.293 10.707C13.902 10.316 13.902 9.684 14.293 9.293C14.684 8.902 15.316 8.902 15.707 9.293L20.707 14.293C20.804 14.39 20.876 14.5 20.925 14.619C20.973 14.735 21 14.863 21 14.997C21 14.999 21 15.001 21 15.003C21 15.137 20.973 15.265 20.925 15.381C20.876 15.5 20.804 15.61 20.707 15.707L15.707 20.707C15.512 20.902 15.256 21 15 21Z"
      fill="white"
    />
  </svg>
)
const Memo = memo(SvgCornerDown)
export default Memo
