import { gql } from '@apollo/client'

export const ADD_STAFF_CART_SELECTED_BOOKABLE_ITEM = gql`
  mutation AddCartSelectedBookableItem(
    $itemStaffVariantId: String
    $id: String!
    $itemId: String!
  ) {
    addCartSelectedBookableItem(
      input: { itemStaffVariantId: $itemStaffVariantId, id: $id, itemId: $itemId }
    ) {
      cart {
        clientMessage
        completedAt
        endTime
        expiresAt
        id
        insertedAt
        startTime
        startTimeId
        updatedAt
        errors {
          code
          description
          message
        }
      }
    }
  }
`
