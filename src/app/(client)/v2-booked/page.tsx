'use client'

import ProtectedRoute from '@/components/route/ProtectedRoute'
import YouAreBooked from '@/components/bookingConfirmed/you_are_booked'

export default function V2BookedPage() {
  return (
    <ProtectedRoute
      element={<YouAreBooked />}
      requiredFields={['appointmentId', 'cartId']}
    />
  )
}
