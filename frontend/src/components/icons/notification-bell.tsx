/*
 *  Copyright (c) 2025 SSR
 *  All rights reserved.
 */
import { FC, memo, SVGProps } from 'react'

interface IProps extends SVGProps<SVGSVGElement> {
  count?: number
  fillColor?: string
  opacity?: number
}

const NotificationBell: FC<IProps> = ({
  count = 0,
  fillColor = '#1A1A1A',
  opacity = 1,
  ...props
}) => {
  const displayCount = count > 99 ? '99+' : count

  const badgeHeight = 16
  const isPill = count > 99
  const badgeWidth = isPill ? 18 : 16

  const defaultWidth = isPill ? 48 : 40
  const defaultHeight = 35

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.width ?? defaultWidth}
      height={props.height ?? defaultHeight}
      viewBox={`0 0 ${defaultWidth} ${defaultHeight}`}
      fill="none"
      {...props}
    >
      <rect width="35" height="35" rx="17.5" fill="white" />
      <path
        fill={fillColor}
        fillOpacity={opacity}
        d="M17.4995 28.5C16.2805 28.5 15.1055 28.056 14.1915 27.25C13.7775 26.885 13.7375 26.253 14.1035 25.839C14.4685 25.424 15.1015 25.384 15.5155 25.75C16.6115 26.717 18.3865 26.717 19.4845 25.75C19.8965 25.386 20.5285 25.424 20.8955 25.839C21.2605 26.253 21.2215 26.885 20.8065 27.25C19.8935 28.056 18.7185 28.5 17.4995 28.5ZM24.1105 23.5H10.8885C9.17055 23.5 8.76255 23.5 8.36455 23.203C7.98955 22.927 7.80355 22.594 7.76455 22.124C7.72455 21.628 7.91855 21.316 8.99455 19.587C9.99555 17.979 10.4995 15.934 10.4995 13.5C10.4995 11.631 11.2275 9.873 12.5495 8.55C13.8725 7.228 15.6305 6.5 17.4995 6.5C19.3685 6.5 21.1265 7.228 22.4495 8.55C23.7715 9.873 24.4995 11.63 24.4995 13.5C24.4995 15.934 25.0045 17.979 25.9985 19.577C27.0815 21.317 27.2745 21.629 27.2345 22.124C27.1965 22.593 27.0095 22.928 26.6295 23.207C26.2355 23.5 25.8275 23.5 24.1105 23.5ZM10.1635 21.499C10.3865 21.5 10.6355 21.5 10.8885 21.5H24.1115C24.3645 21.5 24.6125 21.5 24.8375 21.499C24.6805 21.242 24.4955 20.946 24.3075 20.643C23.1055 18.714 22.4995 16.313 22.4995 13.5C22.4995 12.165 21.9795 10.909 21.0355 9.964C20.0905 9.02 18.8345 8.5 17.4995 8.5C16.1645 8.5 14.9085 9.02 13.9635 9.964C13.0195 10.909 12.4995 12.165 12.4995 13.5C12.4995 16.313 11.8935 18.714 10.6985 20.634C10.5065 20.941 10.3205 21.24 10.1635 21.499Z"
      />
      {count > 0 && (
        <g transform="translate(23, 0)">
          <rect
            width={badgeWidth}
            height={badgeHeight}
            rx={badgeHeight / 2}
            fill="#FF4444"
          />
          <text
            x={badgeWidth / 2 - 0.5}
            y={badgeHeight / 2}
            fill="white"
            fontSize="9"
            fontWeight="500"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="Inter, Roboto, sans-serif"
          >
            {displayCount}
          </text>
        </g>
      )}
    </svg>
  )
}

const Memo = memo(NotificationBell)
export default Memo
