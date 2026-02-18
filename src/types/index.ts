// src/types/componentProps.ts

import { ILocations } from './mapbox'

export interface LocationTypes {
  location: {
    name: string
    address: {
      city: string
      country: string
      state: string
      zip: string
    }
    coordinates: {
      latitude: number
      longitude: number
    }
  }
  state: string
  tz?: string
}
export interface LocationType {
  name?: string
  locationCount?: number
  zipcode?: string
  markers?: MarkerType[]
  longitude?: number
  latitude?: number
  userLocation: {
    longitude?: number
    latitude?: number
  }
  allLocations: {
    locations: ILocations | null
  }
}

export interface MarkerType {
  city?: string
  latitude?: number // Ensuring it's always a number
  longitude?: number // Ensuring it's always a number
}

export interface MapComponentProps {
  currentLocation?: GeolocationCoordinates | null
  locations?: LocationTypes[]
}

export interface GeolocationCoordinates {
  latitude?: number | null
  longitude?: number | null
}

// payment

export interface PaymentImageGridTypes {
  firstOrder: number
  secondOrder: number
  children: React.ReactNode
  image: string | undefined // Accepts either a File object or a string (URL/Base64)
}
export interface SelectedService {
  name: string
  duration: number | null
  price: number
}

export interface cardType {
  cartId?: string
  location?: string
  state?: string
  specialist?: string
  bookedDate?: string
  bookedTime?: string
  specialistId?: string
  isNewClient: boolean
  latitude?: string
  longitude?: string
  serviceId?: string
  isModalOpenedFromLearnMorePage?: boolean
  openModal: boolean
  locationTz: string
  consult: string
  tixelName?: string
  tixelNameId: string
  locationId?: string
  serviceDetailId?: string
  serviceDetailName?: string
  studio?: string
  appointmentId?: string
  phoneNumber?: string
  shouldScheduleFreeConsultation?: boolean
  selectedServices?: SelectedService[]
}
