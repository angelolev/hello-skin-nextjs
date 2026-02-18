'use client'

/**
 * Navigation state compatibility layer for Next.js
 * Replaces React Router's location.state functionality using sessionStorage
 */

const NAVIGATION_STATE_KEY = '__nav_state__'

export function setNavigationState(state: Record<string, any>) {
  if (typeof window === 'undefined') return
  try {
    // Merge with existing state (to support spreading existing state)
    const existing = getNavigationState() || {}
    const merged = { ...existing, ...state }
    sessionStorage.setItem(NAVIGATION_STATE_KEY, JSON.stringify(merged))
  } catch {
    // sessionStorage not available
  }
}

export function getNavigationState(): Record<string, any> | null {
  if (typeof window === 'undefined') return null
  try {
    const data = sessionStorage.getItem(NAVIGATION_STATE_KEY)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

export function clearNavigationState() {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.removeItem(NAVIGATION_STATE_KEY)
  } catch {
    // sessionStorage not available
  }
}
