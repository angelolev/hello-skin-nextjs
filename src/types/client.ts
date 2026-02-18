interface CreditCard {
  brand: string
  expirationMonth: number
  expirationYear: number
  last4: string
}

export type ClientNode = {
  creditCardsOnFile: CreditCard[]
  dob: string | null
  email: string
  hasCardOnFile: boolean
  id: string
  mobilePhone: string
  name: string
}

export type ClientInfo = {
  node: ClientNode
}

export interface PixelClient {
  name?: string
  number?: string
  services?: string | null
  state?: string
  email?: string
  clientId?: string
}
