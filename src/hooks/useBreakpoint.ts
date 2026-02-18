'use client'

import { useState, useEffect } from 'react'

type BreakpointKey = 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

const breakpoints: Record<BreakpointKey, number> = {
  base: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
}

export function useBreakpointValue<T>(values: Partial<Record<BreakpointKey, T>>): T | undefined {
  const [currentValue, setCurrentValue] = useState<T | undefined>(() => {
    if (typeof window === 'undefined') {
      return values.base
    }
    return getValueForWidth(window.innerWidth, values)
  })

  useEffect(() => {
    const handleResize = () => {
      setCurrentValue(getValueForWidth(window.innerWidth, values))
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    return () => window.removeEventListener('resize', handleResize)
  }, [JSON.stringify(values)])

  return currentValue
}

function getValueForWidth<T>(
  width: number,
  values: Partial<Record<BreakpointKey, T>>,
): T | undefined {
  const orderedKeys: BreakpointKey[] = ['2xl', 'xl', 'lg', 'md', 'sm', 'base']

  for (const key of orderedKeys) {
    if (width >= breakpoints[key] && values[key] !== undefined) {
      return values[key]
    }
  }

  return values.base
}
