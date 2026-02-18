export type AppointmentStaff = {
  avatar: string
  bio: string
  displayName: string
  firstName: string
  id: string
  insertedAt: string
  lastName: string
  nickname: string
  updatedAt: string
}

export type AppointmentCartAvailableBookableItemStaffVariant = {
  duration: number
  id: string
  price: number
  staff: AppointmentStaff
}

export type AppointmentCartAvailableBookableItem = {
  description: string
  disabled: boolean
  disabledDescription: string
  id: string
  listPrice: number
  name: string
  staffVariants: AppointmentCartAvailableBookableItemStaffVariant[]
  listDuration: number
  variableDuration: boolean
  variablePrice: boolean
}
export type AppointmentCCartAvailableCategory = {
  __typename: 'CartAvailableCategory'
  categoryType: string
  description: string | null
  disabled: boolean
  disabledDescription: string
  id: string
  name: string
  availableItems: AppointmentCartAvailableBookableItem[]
}
export type CartBookableTime = {
  id: string
  score: number
  startTime: string | number | Date
}

export type FormattedCartBookableTime = CartBookableTime & {
  formattedTime: string
}
