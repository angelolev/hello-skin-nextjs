'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useAppSelector } from '@/hooks/useAppSelector'
import type { cardType } from '@/types'

interface ProtectedRouteProps {
  element: React.ReactElement
  requiredFields: (keyof cardType)[]
}

const ProtectedRoute = ({ element, requiredFields }: ProtectedRouteProps) => {
  const router = useRouter()
  const cartState = useAppSelector((state) => state.cart)

  useEffect(() => {
    // Check if all required fields exist and are not empty
    const isValid = requiredFields.every((field) => {
      const value = cartState[field]
      return value && value !== ''
    })

    // If validation fails, redirect to home page
    if (!isValid) {
      router.replace('/')
    }
  }, [cartState, requiredFields, router])

  // Check validation before rendering
  const isValid = requiredFields.every((field) => {
    const value = cartState[field]
    return value && value !== ''
  })

  // Only render the element if validation passes
  return isValid ? element : null
}

export default ProtectedRoute
