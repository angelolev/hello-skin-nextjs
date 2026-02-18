'use client'

import { useCallback, useRef } from 'react'
import { useSearchParams, usePathname, useRouter } from 'next/navigation'

type ParamValue = string | null | undefined

export function useUrlParams() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()

  // Use refs to avoid re-creating callbacks when searchParams/pathname change
  const pathnameRef = useRef(pathname)
  pathnameRef.current = pathname

  // Stable function: always reads fresh params from window.location.search
  const getFreshParams = useCallback(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search)
    }
    return new URLSearchParams()
  }, [])

  const updateSearchParams = useCallback(
    (params: URLSearchParams) => {
      const search = params.toString()
      const currentPathname = pathnameRef.current
      router.replace(search ? `${currentPathname}?${search}` : currentPathname)
    },
    [router],
  )

  const getParam = useCallback(
    (key: string): string | null => {
      const raw = getFreshParams().get(key)
      if (raw === null || raw === 'null') return null
      return raw
    },
    [getFreshParams],
  )

  const setParam = useCallback(
    (key: string, value: ParamValue) => {
      const params = getFreshParams()

      if (value === null || value === undefined || value === 'null') {
        params.delete(key)
      } else {
        params.set(key, String(value))
      }

      updateSearchParams(params)
    },
    [getFreshParams, updateSearchParams],
  )

  const removeParam = useCallback(
    (key: string) => {
      const params = getFreshParams()
      params.delete(key)
      updateSearchParams(params)
    },
    [getFreshParams, updateSearchParams],
  )

  const setParams = useCallback(
    (updates: Record<string, ParamValue>) => {
      const params = getFreshParams()

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined || value === 'null') {
          params.delete(key)
        } else {
          params.set(key, String(value))
        }
      })

      updateSearchParams(params)
    },
    [getFreshParams, updateSearchParams],
  )

  const allParams = useCallback(
    (transformer?: (value: string) => string) => {
      const params = getFreshParams()
      const obj: Record<string, string> = {}

      params.forEach((value, key) => (obj[key] = transformer ? transformer(value) : value))
      return obj
    },
    [getFreshParams],
  )

  const appendParam = useCallback(
    (key: string, value: ParamValue, delimiter: string = ';') => {
      const params = getFreshParams()

      const existing = params.get(key)
      const encodedValue =
        value !== null && value !== undefined && value !== 'null' ? String(value) : null

      const newRawValue =
        existing && encodedValue ? `${existing}${delimiter}${encodedValue}` : encodedValue

      if (newRawValue === null) {
        params.delete(key)
      } else {
        params.set(key, newRawValue)
      }

      updateSearchParams(params)
    },
    [getFreshParams, updateSearchParams],
  )

  const readParamValues = useCallback(
    (
      key: string,
      delimiter: string = ';',
      transformer?: (value: string) => string,
    ): ParamValue[] | null => {
      const raw = getFreshParams().get(key)
      if (!raw || raw === 'null') return null

      return raw.split(delimiter).map((v) => {
        try {
          return v
        } catch {
          return v
        }
      })
    },
    [getFreshParams],
  )

  return {
    getParam,
    setParam,
    removeParam,
    setParams,
    allParams,
    appendParam,
    readParamValues,
    raw: getFreshParams(),
    searchParams,
  }
}
