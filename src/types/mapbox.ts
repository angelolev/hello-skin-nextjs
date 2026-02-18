import { ICords } from './location'

export interface IMapSearch {
  value: string
  sessionToken: string
  limit: number
  country: string
}

export interface IAddress {
  city: string
  line1: string
  line2: string
  state: string
  zip: string
}

export interface INode {
  address: IAddress
  businessName: string
  externalId: string
  id: string
  name: string
  phoneNumber: string
  coordinates: ICords
  tz: string
}

export interface IEdges {
  node: INode
}

export interface ILocations {
  edges: IEdges[]
}

export interface ILocation {
  state: string
  disabled?: boolean
  locations: INode[]
}
