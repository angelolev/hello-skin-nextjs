'use client'

import { useEffect, RefObject } from 'react'

interface UseOutsideClickProps {
  ref: RefObject<HTMLElement | null>
  handler: () => void
}

export function useOutsideClick({ ref, handler }: UseOutsideClickProps): void {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        handler()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [ref, handler])
}
