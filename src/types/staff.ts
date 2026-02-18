interface CartAvailableBookableItemStaffVariant {
  __typename?: string
  duration: number
  id: string
  price: number
  staff: {
    __typename?: string
    avatar: string
    bio: string
    displayName: string
    firstName: string
    id: string
    insertedAt: string
    lastName: string
    nickname: string
    updatedAt: string
    role: {
      __typename?: string
      id: string
      name: string
    }
  }
}

interface StaffDetails {
  __typename: string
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
export type { CartAvailableBookableItemStaffVariant, StaffDetails }
