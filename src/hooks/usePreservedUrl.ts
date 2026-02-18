'use client'

import { useParams, usePathname, useSearchParams } from 'next/navigation'

export function usePreservedUrl() {
  const params = useParams()
  usePathname()
  const searchParams = useSearchParams()

  return function getPreservedUrl(
    newPathTemplate: string,
    overrideParams?: Record<string, string>,
    overrideSearch?: Record<string, string>,
  ) {
    const finalParams: Record<string, string> = {
      ...(params as Record<string, string>),
      ...(overrideParams ?? {}),
    }

    // Simple generatePath replacement: replace :param with actual values
    let path = newPathTemplate
    Object.entries(finalParams).forEach(([key, value]) => {
      path = path.replace(`:${key}`, value)
    })

    const search = new URLSearchParams(searchParams.toString())
    if (overrideSearch) {
      const overrides = new URLSearchParams(overrideSearch)
      overrides.forEach((value, key) => {
        // null has been converted into "null" because of URLSearchParams
        if (value !== 'null') {
          search.set(key, String(value))
        } else {
          search.delete(key)
        }
      })
    }

    const freshSearch = search.toString()

    return freshSearch ? path + `?${freshSearch}` : path
  }
}
