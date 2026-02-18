'use client'

import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { useEffect, useRef } from 'react'
type ClientImageGridProps = {
  firstOrder: number
  secondOrder: number
  children: React.ReactNode
  image?: string // Accepts a string (URL/Base64)
  leftColumnRef?: any
  setRef?: any
}

const ClientImageGrid: React.FC<ClientImageGridProps> = ({
  firstOrder,
  secondOrder,
  children,
  image,
  leftColumnRef,
  setRef,
}) => {
  const rightColumnRef = useRef(null)
  const pathname = usePathname()
  useEffect(() => {
    if (rightColumnRef.current) {
      setRef(rightColumnRef)
    }
  }, [rightColumnRef])

  useEffect(() => {
    const rightColumn = rightColumnRef.current
    const leftColumn = leftColumnRef?.current

    const handleScroll = (event) => {
      event.preventDefault() // Prevent default scrolling on the right column
      if (leftColumn) {
        leftColumn.scrollTop += event.deltaY // Scroll the left column instead
      }
    }

    if (rightColumn) {
      rightColumn.addEventListener('wheel', handleScroll)
    }

    return () => {
      if (rightColumn) {
        rightColumn.removeEventListener('wheel', handleScroll)
      }
    }
  }, [])

  const getMarginTop = () => {
    if (pathname === '/booking-confirmed' || pathname === '/oldinfo') {
      return '0px'
    }
    return ''
  }

  return (
    <div
      className={clsx(
        'grid grid-cols-1 lg:grid-cols-2 h-[calc(100dvh-100px)] gap-4 lg:gap-16 pt-4 overflow-hidden',
        'lg:mt-0',
      )}
      style={{ marginTop: getMarginTop() }}
    >
      {image && (
        <div
          className={clsx(
            'hidden lg:flex h-[calc(100dvh-117px)] w-full overflow-hidden',
            firstOrder === 0 ? 'justify-start' : 'justify-end',
          )}
          style={{ order: firstOrder }}
          ref={rightColumnRef}
        >
          <img
            className="rounded-tr-[245px] rounded-bl-[245px] h-full w-full object-cover"
            src={image}
            alt="Client image"
          />
        </div>
      )}
      <div
        className="w-full pr-0 lg:pr-[60px] overflow-y-scroll no-scrollbar h-[calc(100dvh-117px)]"
        style={{ order: secondOrder }}
        ref={leftColumnRef}
      >
        {children}
      </div>
    </div>
  )
}

export default ClientImageGrid
