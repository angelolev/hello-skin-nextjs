'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import AppointmentComponent from '../../components/appointment'
import ClientsComponent from '../../components/clients/clients'
import LocationComponent from '../../components/location/index.tsx'
import NewServiceComponent from '../../components/service/help.tsx'
import IndividualComponent from '../../components/service/individual'
import ServiceDetailComponent from '../../components/service/serviceDetail.tsx'

enum Steps {
  Initial = 0,
  State = 1,
  City = 2,
  Service = 3,
  Appointment = 4,
  BookingConfirm = 5,
  Individual = 6,
  SERVICE_DETAIL_PAGE = 7,
}

export const LocationPage = () => {
  const searchParams = useSearchParams()
  const [currentStep, setCurrentStep] = useState<Steps>(0)
  useEffect(() => {
    if (searchParams.size === 0) {
      setCurrentStep(Steps.Initial)
      return
    }

    const state = searchParams.get('state')
    const studio = searchParams.get('location')
    const service = searchParams.get('services')
    const appointmentDate = searchParams.get('appointmentDate')
    const details = searchParams.get('detailsname')
    const treatmentPage = searchParams.get('current_page_name') === 'service_detail_page'

    if (details) {
      setCurrentStep(Steps.Individual)
      return
    }

    if (treatmentPage) {
      setCurrentStep(Steps.SERVICE_DETAIL_PAGE)
      return
    }

    if (!state) {
      setCurrentStep(Steps.Initial)
      return
    }

    if (!studio) {
      setCurrentStep(Steps.State)
      return
    }

    if (!service && !appointmentDate) {
      setCurrentStep(Steps.Service)
      return
    }

    if (service && !appointmentDate) {
      setCurrentStep(Steps.Service)
      return
    }

    if (service && appointmentDate) {
      setCurrentStep(Steps.Appointment)
      return
    }

    // fallback
    setCurrentStep(Steps.Initial)
  }, [searchParams])
  switch (currentStep) {
    case Steps.Initial:
    case Steps.State:
      return <LocationComponent />

    case Steps.Service:
      return <NewServiceComponent onContinue={() => setCurrentStep(Steps.Appointment)} />

    case Steps.Appointment:
      return <AppointmentComponent />

    case Steps.Individual:
      return <IndividualComponent />

    case Steps.BookingConfirm:
      return <ClientsComponent />

    case Steps.SERVICE_DETAIL_PAGE:
      return <ServiceDetailComponent onContinue={() => {}} />

    default:
      return <LocationComponent />
  }
}
