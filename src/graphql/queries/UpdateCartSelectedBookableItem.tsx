import { gql } from '@apollo/client'

export const UPDATE_CART_SELECTED_BOOKABLE_ITEM = gql`
  mutation UpdateCartSelectedBookableItem($id: ID!, $itemId: ID!, $itemStaffVariantId: ID) {
    updateCartSelectedBookableItem(
      input: { id: $id, itemId: $itemId, itemStaffVariantId: $itemStaffVariantId }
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
