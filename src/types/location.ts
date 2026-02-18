export interface LocationType {
  name?: string
  locationCount?: number
  zipcode?: string
  markers?: MarkerType
  longitude?: number
  latitude?: number
}

export interface MarkerType {
  city?: string
  latitude?: number // Ensuring it's always a number
  longitude?: number // Ensuring it's always a number
}

export interface ICords {
  latitude: number
  longitude: number
}

export type Address = {
  city: string
  country: string
  line1: string
  line2: string | null
  province: string | null
  state: string
  zip?: string
}

export type LocationApiType = {
  name: string
  businessName: string
  address: Address
}
