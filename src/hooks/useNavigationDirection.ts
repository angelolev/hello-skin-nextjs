'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
// Define the booking flow order
const routeOrder = [
  '/',
  '/booking',
  '/service-detail',
  '/treatment-detail',
  '/book-time',
  '/booking/appointment',
  '/v2-phone-number',
  '/phone-number',
  '/otp',
  '/v2-otp',
  '/info',
  '/oldinfo',
  '/payment-info',
  '/v2-confirm-your-appointment',
  '/v2-booked',
  '/booking-confirmed',
]

export const useNavigationDirection = (): 'forward' | 'backward' => {
  const pathname = usePathname()
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward')
  const [previousPath, setPreviousPath] = useState<string>('')

  useEffect(() => {
    const currentPath = pathname

    if (previousPath) {
      const previousIndex = routeOrder.indexOf(previousPath)
      const currentIndex = routeOrder.indexOf(currentPath)

      // If both routes are in the defined order
      if (previousIndex !== -1 && currentIndex !== -1) {
        setDirection(currentIndex > previousIndex ? 'forward' : 'backward')
      } else {
        // Default to forward for routes not in the order
        setDirection('forward')
      }
    }

    setPreviousPath(currentPath)
  }, [pathname, previousPath])

  return direction
}
