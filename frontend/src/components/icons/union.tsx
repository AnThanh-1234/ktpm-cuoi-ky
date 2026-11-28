import type { SVGProps, FC } from 'react'
import { memo } from 'react'
interface IUnionIconProps extends SVGProps<SVGSVGElement> {
  fillColor?: string
}
const SvgUnion: FC<IUnionIconProps> = ({ fillColor = '#fff', ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={27}
    height={27}
    fill="none"
    viewBox="0 0 27 27"
    {...props}
  >
    <path
      fill={fillColor}
      d="M23.436 26.546a3.11 3.11 0 0 0 3.11-3.111V5.185a3.11 3.11 0 0 0-3.11-3.112H22.19V0h-2.074v2.073H6.43V0H4.355v2.073H3.111A3.11 3.11 0 0 0 0 5.185v18.25a3.11 3.11 0 0 0 3.111 3.11zM2.074 5.185c0-.573.465-1.038 1.037-1.038h1.244v2.075H6.43V4.147h13.688v2.075h2.074V4.147h1.245c.572 0 1.037.465 1.037 1.038v2.488H2.074zm1.037 19.287a1.037 1.037 0 0 1-1.037-1.037V9.747h22.399v13.688c0 .572-.465 1.037-1.037 1.037zm2.904-12.547H3.94v2.074h2.075zm4.147 0H8.088v2.074h2.074zm4.148 0h-2.074v2.074h2.074zm4.148 0h-2.074v2.074h2.074zm4.148 0h-2.074v2.074h2.073zm-1.4 8.113 1.711-1.635-2.364-.337-1.058-2.1-1.058 2.1-2.364.337 1.711 1.635-.404 2.309 2.115-1.09 2.114 1.09zM6.015 16.072H3.94v2.075h2.075zm4.147 0H8.088v2.075h2.074zm4.148 0h-2.074v2.075h2.074zm-8.295 4.149H3.94v2.073h2.075zm4.147 0H8.088v2.073h2.074zm4.148 0h-2.074v2.073h2.074z"
    />
  </svg>
)
const Memo = memo(SvgUnion)
export default Memo
