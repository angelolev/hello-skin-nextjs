'use client'

import { useRouter } from 'next/navigation'
import { useCallback } from 'react'
import { setNavigationState, getNavigationState } from '@/lib/navigationState'

/**
 * Custom router hook that supports location.state-like functionality
 * Compatible with the React Router navigate(path, { state }) pattern
 */
export function useAppRouter() {
  const router = useRouter()

  const push = useCallback(
    (path: string, options?: { state?: Record<string, any>; replace?: boolean }) => {
      if (options?.state) {
        setNavigationState(options.state)
      }
      if (options?.replace) {
        router.replace(path)
      } else {
        router.push(path)
      }
    },
    [router],
  )

  const replace = useCallback(
    (path: string, options?: { state?: Record<string, any> }) => {
      if (options?.state) {
        setNavigationState(options.state)
      }
      router.replace(path)
    },
    [router],
  )

  return {
    push,
    replace,
    back: router.back,
    forward: router.forward,
    refresh: router.refresh,
    prefetch: router.prefetch,
  }
}

/**
 * Hook to read navigation state (replaces location.state)
 */
export function useLocationState<T = Record<string, any>>(): T | null {
  return getNavigationState() as T | null
}
